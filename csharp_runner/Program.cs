using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Reflection;
using System.Runtime.Loader;
using System.Text.Json;
using System.Text.Json.Serialization;
using Microsoft.CodeAnalysis;
using Microsoft.CodeAnalysis.CSharp;
using Microsoft.CodeAnalysis.CSharp.Syntax;
using UnityEngine;

namespace UnityQuest.Runner
{
    public sealed class InfiniteLoopException : Exception
    {
        public InfiniteLoopException() : base("Infinite loop detected! Your loop ran over 50,000 times without stopping. Make sure your loop condition eventually becomes false.") { }
    }

    public static class LoopGuard
    {
        [ThreadStatic]
        private static int _ticks;
        private const int MaxTicks = 50_000;

        public static void Reset() => _ticks = 0;
        public static void Tick()
        {
            if (++_ticks > MaxTicks)
                throw new InfiniteLoopException();
        }
    }

    internal sealed class LoopGuardRewriter : CSharpSyntaxRewriter
    {
        private static StatementSyntax GuardCall =>
            SyntaxFactory.ExpressionStatement(
                SyntaxFactory.InvocationExpression(
                    SyntaxFactory.ParseName("global::UnityQuest.Runner.LoopGuard.Tick")));

        private static StatementSyntax Wrap(StatementSyntax body)
        {
            if (body is BlockSyntax block)
                return block.WithStatements(block.Statements.Insert(0, GuardCall));
            return SyntaxFactory.Block(GuardCall, body);
        }

        public override SyntaxNode? VisitWhileStatement(WhileStatementSyntax node)
            => base.VisitWhileStatement(node.WithStatement(Wrap(node.Statement)));

        public override SyntaxNode? VisitForStatement(ForStatementSyntax node)
            => base.VisitForStatement(node.WithStatement(Wrap(node.Statement)));

        public override SyntaxNode? VisitForEachStatement(ForEachStatementSyntax node)
            => base.VisitForEachStatement(node.WithStatement(Wrap(node.Statement)));

        public override SyntaxNode? VisitDoStatement(DoStatementSyntax node)
            => base.VisitDoStatement(node.WithStatement(Wrap(node.Statement)));
    }

    public sealed class RunRequest
    {
        public string practiceId { get; set; } = "";
        public string codeMode { get; set; } = "snippet"; // snippet | members | full
        public string userCode { get; set; } = "";
        public string setupCode { get; set; } = "";
        public string testCode { get; set; } = "";
        public int maxFrames { get; set; } = 1;
        public float stepDt { get; set; } = 1f / 60f;
        public string sceneMode { get; set; } = "robot";
        public bool recordTrail { get; set; } = false;
    }

    public sealed class DiagnosticInfo
    {
        public string code { get; set; } = "";
        public int line { get; set; }
        public int column { get; set; }
        public string message { get; set; } = "";
        public string friendlyHint { get; set; } = "";
    }

    public sealed class RunResponse
    {
        public bool compiled { get; set; }
        public bool allPassed { get; set; }
        public string? runtimeError { get; set; }
        public List<DiagnosticInfo> diagnostics { get; set; } = new();
        public List<CheckResult> checks { get; set; } = new();
        public List<SimLog> logs { get; set; } = new();
        public List<SimFrame> frames { get; set; } = new();
        public long elapsedMs { get; set; }
    }

    internal sealed class CollectibleContext : AssemblyLoadContext
    {
        public CollectibleContext() : base(isCollectible: true) { }
        protected override Assembly? Load(AssemblyName assemblyName) => null;
    }

    internal static class Program
    {
        private static readonly List<MetadataReference> BaseReferences = BuildReferences();

        private static List<MetadataReference> BuildReferences()
        {
            var refs = new List<MetadataReference>();
            var tpa = AppContext.GetData("TRUSTED_PLATFORM_ASSEMBLIES") as string;
            if (!string.IsNullOrEmpty(tpa))
            {
                foreach (var path in tpa.Split(Path.PathSeparator))
                {
                    if (File.Exists(path))
                        refs.Add(MetadataReference.CreateFromFile(path));
                }
            }
            return refs;
        }

        private static string FriendlyExplain(Diagnostic d)
        {
            return d.Id switch
            {
                "CS1002" => "Missing semicolon `;` at the end of a statement. In C#, every statement ends with `;`.",
                "CS0103" => "Unknown name! Check spelling and capitalization (C# is case-sensitive: `Move` != `move`, `Debug` != `debug`).",
                "CS0246" => "Type or namespace not found. Check spelling or make sure `using UnityEngine;` is included.",
                "CS0029" => "Type mismatch! You tried to store or pass one type (like `string` or `float`) where another type was expected.",
                "CS0266" => "Cannot implicitly convert `double` or `float` to `int`. Remember to put `f` after float literals like `3.5f`!",
                "CS0117" => "That class or struct doesn't have a member with that name. Check method/property spelling and capitalization.",
                "CS1503" => "Wrong argument type passed to a method. Check the order and types of arguments inside `(...)`.",
                "CS7036" => "Missing required argument when calling a method or constructor.",
                "CS0161" => "Not all code paths return a value! Every branch of a non-`void` method must `return` a result.",
                "CS1513" => "Expected closing brace `}` — check that every `{` has a matching `}`.",
                "CS1519" => "Unexpected token in class or method declaration. Check braces `{}` and semicolons `;`.",
                _ => "Check the highlighted line for syntax or type errors."
            };
        }

        private static (string source, int lineOffset) AssembleUserSource(RunRequest req)
        {
            const string header = @"using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.Events;
using UnityQuest;

";
            int headerLines = header.Split('\n').Length - 1;

            if (req.codeMode == "snippet")
            {
                string prefix = header + "public class UserScript : MonoBehaviour\n{\n    public void Run()\n    {\n";
                int offset = prefix.Split('\n').Length - 1;
                string suffix = "\n    }\n}\n";
                return (prefix + req.userCode + suffix, offset);
            }
            if (req.codeMode == "members")
            {
                string prefix = header + "public class PlayerRobot : MonoBehaviour\n{\n";
                int offset = prefix.Split('\n').Length - 1;
                string suffix = "\n}\n";
                return (prefix + req.userCode + suffix, offset);
            }

            // "full" mode: add standard usings if user omitted them
            if (req.userCode.Contains("using UnityEngine") || req.userCode.Contains("using System"))
                return (req.userCode, 0);

            return (header + req.userCode, headerLines);
        }

        private static string AssembleHarnessSource(RunRequest req)
        {
            return $@"using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;
using UnityEngine;
using UnityEngine.Events;
using UnityQuest;

public static class PracticeHarness
{{
    public static GameObject? Setup(SimWorld world)
    {{
{req.setupCode}
    }}

    public static List<CheckResult> Evaluate(SimWorld world, GameObject? primary, MonoBehaviour? script)
    {{
        var checks = new List<CheckResult>();
{req.testCode}
        return checks;
    }}
}}
";
        }

        private static RunResponse Execute(RunRequest req)
        {
            var sw = System.Diagnostics.Stopwatch.StartNew();
            var resp = new RunResponse();

            var (userSource, lineOffset) = AssembleUserSource(req);
            var harnessSource = AssembleHarnessSource(req);

            var parseOpts = CSharpParseOptions.Default.WithLanguageVersion(LanguageVersion.CSharp13);
            var userTree = CSharpSyntaxTree.ParseText(userSource, parseOpts, path: "UserCode.cs");
            var rewrittenRoot = new LoopGuardRewriter().Visit(userTree.GetRoot());
            var guardedUserTree = userTree.WithRootAndOptions(rewrittenRoot, parseOpts);
            var harnessTree = CSharpSyntaxTree.ParseText(harnessSource, parseOpts, path: "PracticeHarness.cs");

            var compilation = CSharpCompilation.Create(
                "UserPractice_" + Guid.NewGuid().ToString("N"),
                new[] { guardedUserTree, harnessTree },
                BaseReferences,
                new CSharpCompilationOptions(OutputKind.DynamicallyLinkedLibrary));

            using var ms = new MemoryStream();
            var emit = compilation.Emit(ms);

            if (!emit.Success)
            {
                resp.compiled = false;
                foreach (var d in emit.Diagnostics.Where(d => d.Severity == DiagnosticSeverity.Error))
                {
                    var span = d.Location.GetLineSpan();
                    bool isUserFile = span.Path == "UserCode.cs";
                    int line = isUserFile ? Math.Max(1, span.StartLinePosition.Line + 1 - lineOffset) : 1;
                    resp.diagnostics.Add(new DiagnosticInfo
                    {
                        code = d.Id,
                        line = line,
                        column = span.StartLinePosition.Character + 1,
                        message = isUserFile ? d.GetMessage() : $"[Harness error] {d.GetMessage()}",
                        friendlyHint = FriendlyExplain(d)
                    });
                }
                resp.elapsedMs = sw.ElapsedMilliseconds;
                return resp;
            }

            resp.compiled = true;
            ms.Seek(0, SeekOrigin.Begin);

            var alc = new CollectibleContext();
            try
            {
                var asm = alc.LoadFromStream(ms);
                var harnessType = asm.GetType("PracticeHarness")!;
                var setupMethod = harnessType.GetMethod("Setup")!;
                var evalMethod = harnessType.GetMethod("Evaluate")!;

                var world = new SimWorld
                {
                    MaxFrames = Math.Clamp(req.maxFrames, 1, 600),
                    StepDt = req.stepDt > 0 ? req.stepDt : 1f / 60f,
                    SceneMode = req.sceneMode,
                    RecordTrail = req.recordTrail
                };
                SimWorld.Current = world;
                Time.deltaTime = world.StepDt;
                Time.fixedDeltaTime = 1f / 50f;
                Time.time = 0f;
                Time.timeScale = 1f;
                Time.frameCount = 0;
                Input.HeldKeys.Clear();
                Input.DownKeys.Clear();
                Input.HorizontalAxis = 0f;
                Input.VerticalAxis = 0f;
                LoopGuard.Reset();

                var primary = setupMethod.Invoke(null, new object[] { world }) as GameObject;

                // Find user MonoBehaviour type (if any)
                MonoBehaviour? userScript = null;
                var monoTypes = asm.GetTypes()
                    .Where(t => !t.IsAbstract && typeof(MonoBehaviour).IsAssignableFrom(t))
                    .ToList();

                if (monoTypes.Count > 0)
                {
                    if (primary == null)
                        primary = world.Spawn("Player", req.sceneMode == "turtle" ? "turtle" : "robot", 0, 0);

                    var primaryMonoType = monoTypes.FirstOrDefault(t => t.Name is "UserScript" or "PlayerRobot" or "PlayerController" or "Player")
                                          ?? monoTypes[0];
                    userScript = primary.AddComponent(primaryMonoType) as MonoBehaviour;
                }

                world.CaptureFrame(0, 0f);

                // Invoke Run / Awake / Start / FixedUpdate / Update
                InvokeLifecycle(userScript, "Awake");
                InvokeLifecycle(userScript, "OnEnable");
                InvokeLifecycle(userScript, "Start");
                InvokeLifecycle(userScript, "Run");
                world.CaptureFrame(1, world.StepDt);

                if (world.MaxFrames > 1)
                {
                    for (int f = 1; f <= world.MaxFrames; f++)
                    {
                        Time.frameCount = f;
                        Time.time = f * world.StepDt;
                        world.OnStepInput?.Invoke(f, Time.time);

                        foreach (var go in world.Entities.ToArray())
                        {
                            if (!go.activeSelf) continue;
                            foreach (var mb in go.Components.OfType<MonoBehaviour>().ToArray())
                            {
                                InvokeLifecycle(mb, "FixedUpdate");
                                InvokeLifecycle(mb, "Update");
                                mb.TickCoroutines(world.StepDt);
                            }
                            foreach (var rb in go.Components.OfType<Rigidbody2D>().ToArray())
                            {
                                rb.Step(world.StepDt);
                            }
                        }
                        world.CaptureFrame(f + 1, Time.time);
                        Input.DownKeys.Clear();
                    }
                }

                // Force final frame snapshot
                if (world.Frames.Count == 0)
                    world.CaptureFrame(0, 0f);

                var checks = (List<CheckResult>)evalMethod.Invoke(null, new object?[] { world, primary, userScript })!;
                resp.checks = checks;
                resp.allPassed = checks.Count > 0 && checks.All(c => c.passed);
                resp.logs = world.Logs;
                resp.frames = world.Frames;
            }
            catch (TargetInvocationException tie) when (tie.InnerException != null)
            {
                resp.runtimeError = tie.InnerException.Message;
                if (SimWorld.Current != null)
                {
                    resp.logs = SimWorld.Current.Logs;
                    resp.frames = SimWorld.Current.Frames;
                }
            }
            catch (Exception ex)
            {
                resp.runtimeError = ex.Message;
            }
            finally
            {
                SimWorld.Current = null;
                alc.Unload();
            }

            resp.elapsedMs = sw.ElapsedMilliseconds;
            return resp;
        }

        private static void InvokeLifecycle(MonoBehaviour? mb, string methodName)
        {
            if (mb == null) return;
            var m = mb.GetType().GetMethod(methodName, BindingFlags.Instance | BindingFlags.Public | BindingFlags.NonPublic);
            if (m != null && m.GetParameters().Length == 0)
            {
                m.Invoke(mb, null);
            }
        }

        public static int Main(string[] args)
        {
            // Warm up Roslyn once
            _ = Execute(new RunRequest
            {
                codeMode = "snippet",
                userCode = "int _w = 1;",
                setupCode = "return null;",
                testCode = "checks.Add(new CheckResult { label = \"ok\", passed = true });"
            });

            Console.WriteLine("{\"ready\":true}");
            Console.Out.Flush();

            string? line;
            while ((line = Console.ReadLine()) != null)
            {
                if (string.IsNullOrWhiteSpace(line)) continue;
                try
                {
                    var req = JsonSerializer.Deserialize<RunRequest>(line);
                    if (req == null) continue;
                    var resp = Execute(req);
                    Console.WriteLine(JsonSerializer.Serialize(resp));
                }
                catch (Exception ex)
                {
                    var err = new RunResponse { compiled = false, runtimeError = "Runner error: " + ex.Message };
                    Console.WriteLine(JsonSerializer.Serialize(err));
                }
                Console.Out.Flush();
            }
            return 0;
        }
    }
}
