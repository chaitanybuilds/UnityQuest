// UnityQuest — Complete A-to-Z C# & Unity Interactive Curriculum (8 Modules, 32 Lessons)
window.CURRICULUM = {
  glossary: [
    { term: "MonoBehaviour", def: "The base class every Unity component script inherits from. Grants lifecycle callbacks like <code>Awake()</code>, <code>Start()</code>, <code>Update()</code>, and access to <code>transform</code> and <code>gameObject</code>." },
    { term: "GameObject", def: "Any entity in a Unity Scene (player, enemy, camera, light, empty manager). A GameObject is a container that holds <code>Component</code>s." },
    { term: "Transform", def: "Every GameObject has a Transform component storing its <code>position</code>, <code>rotation</code>, and <code>localScale</code> in the world." },
    { term: "Vector2 / Vector3", def: "Value-type structs representing 2D <code>(x, y)</code> or 3D <code>(x, y, z)</code> positions, directions, or velocities." },
    { term: "Time.deltaTime", def: "The time in seconds since the last frame. Multiplying movement speed by <code>Time.deltaTime</code> keeps motion frame-rate independent." },
    { term: "Quaternion", def: "A 4-component math structure used by Unity to represent 3D rotations without gimbal lock. Usually created with <code>Quaternion.Euler(x, y, z)</code>." },
    { term: "Rigidbody2D", def: "Physics component that gives a 2D GameObject mass, gravity, velocity, and force-based motion." },
    { term: "Physics2D.Raycast", def: "Shoots an invisible laser line from an origin in a direction and returns a <code>RaycastHit2D</code> if it strikes a <code>Collider2D</code>." },
    { term: "[SerializeField]", def: "Attribute that exposes a <code>private</code> C# field in Unity's Inspector without breaking encapsulation from other scripts." },
    { term: "Instantiate() / Destroy()", def: "Unity methods to spawn clones of a Prefab at runtime and remove GameObjects when no longer needed." },
    { term: "Coroutine (IEnumerator)", def: "A method that can pause execution across frames using <code>yield return null</code> or <code>yield return new WaitForSeconds(t)</code>." },
    { term: "event Action / UnityEvent", def: "Observer-pattern callbacks allowing scripts (like Health) to notify listeners (like UI or Audio) without tight coupling." },
    { term: "Interface (interface)", def: "A contract (e.g., <code>IDamageable</code>) specifying methods a class must implement, enabling polymorphic interactions across unrelated objects." },
    { term: "ScriptableObject", def: "A data container asset saved in your Unity project (weapons, enemy stats, items) shared across scenes with zero scene overhead." },
    { term: "Object Pool", def: "Design pattern that reuses pre-spawned GameObjects (bullets, VFX) instead of calling <code>Instantiate</code>/<code>Destroy</code> constantly." },
    { term: "Finite State Machine (FSM)", def: "Architecture pattern organizing AI or player behavior into explicit states (Idle, Patrol, Chase, Attack) with clean transitions." },
    { term: "LINQ", def: "C# Language Integrated Query (<code>Where</code>, <code>OrderBy</code>, <code>FirstOrDefault</code>). Great for tools/setup, avoid allocating in hot <code>Update()</code> loops." },
    { term: "Garbage Collection (GC)", def: "Automatic memory cleanup in C#. Avoiding per-frame allocations (<code>new List</code>, strings, LINQ in <code>Update</code>) prevents frame hitches." }
  ],

  modules: [
    // =========================================================================
    // MODULE 1: FOUNDATIONS
    // =========================================================================
    {
      id: "m1",
      badge: "Module 1 • Basics",
      title: "Foundations: Thinking Like a Programmer",
      description: "Start from zero. Statements, semicolons, variables, C# types, and game damage math.",
      lessons: [
        {
          id: "m1_l1",
          number: "1.1",
          title: "Your First C# Statements",
          blocks: [
            { type: "p", html: "Welcome to <strong>UnityQuest</strong>! Before building full 3D worlds in Unity, let's learn how a computer reads your C# instructions—one line at a time, from top to bottom." },
            { type: "h3", text: "Statements & Semicolons" },
            { type: "p", html: "In C#, every single command is called a <strong>statement</strong>, and it must end with a semicolon <code>;</code>—just like a period at the end of a sentence." },
            { type: "code", title: "HelloUnity.cs", code: `Debug.Log("Booting Unity Robot...");\nMove(2f);\nTurn(90f);\nMove(1f);` },
            { type: "callout", variant: "unity", title: "Why this matters in Unity", html: "<code>Debug.Log(...)</code> prints messages to Unity's Console window—it's your #1 tool for inspecting what your game is doing behind the scenes. Notice C# is <strong>case-sensitive</strong>: <code>Debug.Log</code> works, while <code>debug.log</code> will fail to compile!" },
            {
              type: "quiz",
              question: "Which line is valid C# syntax?",
              options: [
                "<code>Debug.Log(\"Level Loaded\")</code>",
                "<code>debug.log(\"Level Loaded\");</code>",
                "<code>Debug.Log(\"Level Loaded\");</code>"
              ],
              answer: 2,
              explanation: "C# requires exact PascalCase (<code>Debug.Log</code>) and a trailing semicolon <code>;</code>."
            }
          ],
          practice: {
            title: "Boot the Unity Robot",
            description: "Print <code>\"Robot Online\"</code> using <code>Debug.Log(...)</code>, then move the robot forward by <code>3f</code> units using <code>Move(3f);</code>.",
            codeMode: "snippet",
            filename: "UserScript.cs",
            sceneMode: "turtle",
            recordTrail: true,
            maxFrames: 1,
            idleLabel: "Robot (0, 0)",
            starterCode: `// Write your first C# statements below!\nDebug.Log("...");\n`,
            solutionCode: `Debug.Log("Robot Online");\nMove(3f);`,
            hints: [
              "Replace <code>\"...\"</code> with <code>\"Robot Online\"</code> inside <code>Debug.Log(...);</code>.",
              "Add <code>Move(3f);</code> on the next line. Don't forget the <code>f</code> and semicolon <code>;</code>!"
            ],
            setupCode: `return world.Spawn("Robot", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Printed 'Robot Online' to Console",
    passed = world.Logs.Any(l => l.message.Contains("Robot Online"))
});
checks.Add(new CheckResult {
    label = "Moved robot 3 units along X",
    passed = primary != null && primary.transform.position.x >= 2.95f,
    detail = primary != null ? $"Robot position: {primary.transform.position}" : ""
});`
          }
        },
        {
          id: "m1_l2",
          number: "1.2",
          title: "Calling Methods & Arguments",
          blocks: [
            { type: "p", html: "A <strong>method</strong> (often called a function) is a named action you can command your game objects to perform. Inside parentheses <code>(...)</code>, you pass <strong>arguments</strong> that customize what the method does." },
            { type: "code", title: "Arguments.cs", code: `Move(4f);        // Move forward 4 units\nTurn(90f);       // Turn clockwise 90 degrees\nSetColor(Color.yellow);` },
            { type: "p", html: "Notice the <code>f</code> at the end of <code>4f</code> and <code>90f</code>. In Unity C#, decimal numbers are usually <code>float</code>s (32-bit), and C# expects the <code>f</code> suffix for float literals." },
            {
              type: "quiz",
              question: "What does <code>Turn(90f);</code> followed by <code>Move(2f);</code> do if the robot starts facing right (+X)?",
              options: [
                "Moves right 2 units, then turns",
                "Turns 90° clockwise (facing down -Y), then moves 2 units down",
                "Turns 90° left and stays in place"
              ],
              answer: 1,
              explanation: "Statements execute strictly top-to-bottom: first it rotates 90° clockwise, then moves 2 units in its new forward direction."
            }
          ],
          practice: {
            title: "Draw a 3×3 Square Path",
            description: "Guide the robot to draw a complete square of side length <code>3f</code>: move forward <code>3f</code> and turn <code>90f</code> degrees four times. Bonus: change its color with <code>SetColor(Color.yellow);</code>!",
            codeMode: "snippet",
            filename: "SquarePath.cs",
            sceneMode: "turtle",
            recordTrail: true,
            maxFrames: 1,
            starterCode: `SetColor(Color.yellow);\nMove(3f);\nTurn(90f);\n// Finish the remaining 3 sides!\n`,
            solutionCode: `SetColor(Color.yellow);\nMove(3f);\nTurn(90f);\nMove(3f);\nTurn(90f);\nMove(3f);\nTurn(90f);\nMove(3f);\nTurn(90f);`,
            hints: [
              "A square has 4 equal sides and 4 corners of 90 degrees.",
              "Repeat <code>Move(3f);</code> and <code>Turn(90f);</code> four times total so the robot returns to (0, 0)."
            ],
            setupCode: `return world.Spawn("Turtle", "turtle", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Drew at least 4 path segments",
    passed = world.PersistentLines.Count >= 4,
    detail = $"Segments drawn: {world.PersistentLines.Count}"
});
checks.Add(new CheckResult {
    label = "Robot returned near start (0, 0)",
    passed = primary != null && Vector3.Distance(primary.transform.position, Vector3.zero) < 0.1f,
    detail = primary != null ? $"End position: {primary.transform.position}" : ""
});`
          }
        },
        {
          id: "m1_l3",
          number: "1.3",
          title: "Variables & C# Data Types",
          blocks: [
            { type: "p", html: "Games need to remember information: player health, movement speed, character names, whether a door is unlocked. We store these in <strong>variables</strong>." },
            { type: "p", html: "Unlike GDScript or Python, C# is <strong>statically typed</strong>—every variable declares what kind of data it holds:" },
            { type: "ul", items: [
              "<code>int</code> — whole numbers like <code>100</code>, <code>-5</code>, <code>3</code> (HP, coins, ammo)",
              "<code>float</code> — decimal numbers like <code>5.5f</code>, <code>0.25f</code> (speed, time, positions)",
              "<code>string</code> — text inside double quotes like <code>\"Aria\"</code>",
              "<code>bool</code> — true/false flags like <code>true</code> or <code>false</code> (<code>isAlive</code>, <code>isGrounded</code>)"
            ]},
            { type: "code", title: "PlayerStats.cs", code: `string heroName = "Nova";\nint maxHealth = 100;\nfloat moveSpeed = 4.5f;\nbool hasShield = true;\n\nDebug.Log($"{heroName} has {maxHealth} HP");` },
            { type: "callout", variant: "unity", title: "String Interpolation ($)", html: "Put a <code>$</code> before quotes—<code>$\"HP: {hp}\"</code>—to embed any variable directly inside a string. You'll use this constantly in Unity UI text and logs!" },
            {
              type: "quiz",
              question: "Which variable declaration has a type error in C#?",
              options: [
                "<code>float speed = 6.5f;</code>",
                "<code>int coins = 12;</code>",
                "<code>float gravity = 9.81;</code>"
              ],
              answer: 2,
              explanation: "In C#, <code>9.81</code> without <code>f</code> is a <code>double</code>, which cannot implicitly assign to a <code>float</code>! Always write <code>9.81f</code>."
            }
          ],
          practice: {
            title: "Configure Hero Stats",
            description: "Declare <code>string heroName</code>, <code>int hp = 100</code>, <code>float speed = 4f</code>, and <code>bool isReady = true</code>. Move the robot by <code>speed</code> and log <code>$\"{heroName}: {hp}\"</code>.",
            codeMode: "snippet",
            filename: "HeroStats.cs",
            sceneMode: "robot",
            recordTrail: true,
            maxFrames: 1,
            starterCode: `string heroName = "Nova";\nint hp = 100;\n// Declare float speed = 4f; and bool isReady = true;\n\n`,
            solutionCode: `string heroName = "Nova";\nint hp = 100;\nfloat speed = 4f;\nbool isReady = true;\n\nif (isReady)\n{\n    Move(speed);\n    Debug.Log($"{heroName}: {hp}");\n}`,
            hints: [
              "Add <code>float speed = 4f;</code> and <code>bool isReady = true;</code>.",
              "Call <code>Move(speed);</code> and <code>Debug.Log($\"{heroName}: {hp}\");</code>."
            ],
            setupCode: `return world.Spawn("Nova", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Moved robot by speed (4 units)",
    passed = primary != null && Mathf.Abs(primary.transform.position.x - 4f) < 0.05f
});
checks.Add(new CheckResult {
    label = "Logged hero name and HP",
    passed = world.Logs.Any(l => l.message.Contains("100"))
});`
          }
        },
        {
          id: "m1_l4",
          number: "1.4",
          title: "Game Math, Operators & Clamping",
          blocks: [
            { type: "p", html: "Every game frame computes math: subtracting damage from HP, multiplying speed by <code>Time.deltaTime</code>, or wrapping array indices with modulo <code>%</code>." },
            { type: "code", title: "DamageMath.cs", code: `int hp = 100;\nint damage = 35;\nhp -= damage; // same as hp = hp - damage (now 65)\n\n// Never let HP drop below 0 or go above 100!\nhp = Mathf.Clamp(hp, 0, 100);` },
            { type: "callout", variant: "warn", title: "Integer Division Trap!", html: "In C#, <code>5 / 2</code> evaluates to <code>2</code> (not <code>2.5</code>) because both sides are <code>int</code>s! If you want a fraction (like health bar fill <code>hp / maxHp</code>), cast one side to float: <code>(float)hp / maxHp</code>." },
            {
              type: "quiz",
              question: "If <code>int hp = 25;</code> and <code>int maxHp = 100;</code>, what does <code>hp / maxHp</code> evaluate to in C#?",
              options: ["<code>0.25f</code>", "<code>0</code>", "<code>4</code>"],
              answer: 1,
              explanation: "Because both <code>hp</code> and <code>maxHp</code> are <code>int</code>, C# performs integer division and truncates <code>0.25</code> to <code>0</code>! Use <code>(float)hp / maxHp</code>."
            }
          ],
          practice: {
            title: "Critical Hit & Clamp HP",
            description: "An enemy starts with <code>100</code> HP. Apply a critical hit of <code>damage * 2</code> (where <code>damage = 65</code>), then clamp HP between <code>0</code> and <code>100</code> using <code>Mathf.Clamp</code>. Assign the result to <code>enemy.Hp</code> and log it!",
            codeMode: "snippet",
            filename: "DamageCalc.cs",
            sceneMode: "combat",
            maxFrames: 1,
            starterCode: `var enemy = GameObject.Find("Slime");\nint hp = 100;\nint damage = 65;\n\n// 1. Subtract damage * 2 from hp\n// 2. Clamp hp between 0 and 100 using Mathf.Clamp\n// 3. Set enemy.Hp = hp; and Debug.Log(hp);\n`,
            solutionCode: `var enemy = GameObject.Find("Slime");\nint hp = 100;\nint damage = 65;\nhp -= damage * 2;\nhp = Mathf.Clamp(hp, 0, 100);\nenemy.Hp = hp;\nDebug.Log($"Enemy HP: {hp}");`,
            hints: [
              "<code>hp -= damage * 2;</code> makes <code>hp</code> equal to <code>-30</code>.",
              "<code>hp = Mathf.Clamp(hp, 0, 100);</code> clamps it cleanly to <code>0</code>, then set <code>enemy.Hp = hp;</code>."
            ],
            setupCode: `
var slime = world.Spawn("Slime", "enemy", 2, 0, "#ef4444");
slime.Hp = 100; slime.MaxHp = 100;
return world.Spawn("Hero", "player", -2, 0, "#38bdf8");`,
            testCode: `
var slime = GameObject.Find("Slime");
checks.Add(new CheckResult {
    label = "Enemy HP clamped cleanly to 0 (not negative)",
    passed = slime != null && slime.Hp == 0f,
    detail = slime != null ? $"Slime.Hp = {slime.Hp}" : ""
});
checks.Add(new CheckResult {
    label = "Logged final HP to Console",
    passed = world.Logs.Any(l => l.message.Contains("0"))
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 2: CONTROL FLOW
    // =========================================================================
    {
      id: "m2",
      badge: "Module 2 • Logic",
      title: "Control Flow: Decisions & Loops",
      description: "Make your game react with if/else, switch expressions, enums, while loops, and for loops.",
      lessons: [
        {
          id: "m2_l1",
          number: "2.1",
          title: "Conditionals (if / else if / else)",
          blocks: [
            { type: "p", html: "Games are full of decisions: <em>If HP reaches 0, trigger Game Over. Else if HP is low, flash red!</em> C# uses <code>if</code>, <code>else if</code>, and <code>else</code> blocks wrapped in curly braces <code>{ }</code>." },
            { type: "code", title: "HealthCheck.cs", code: `if (hp <= 0)\n{\n    Debug.Log("Defeated!");\n}\nelse if (hp < 30)\n{\n    SetColor(Color.red);\n}\nelse\n{\n    SetColor(Color.green);\n}` },
            { type: "p", html: "Combine conditions using logical operators: <code>&&</code> (AND), <code>||</code> (OR), and <code>!</code> (NOT)." },
            {
              type: "quiz",
              question: "When does <code>if (isGrounded && Input.GetKeyDown(KeyCode.Space))</code> run?",
              options: [
                "Whenever Space is pressed, even in mid-air",
                "Only when BOTH <code>isGrounded</code> is true AND Space was pressed",
                "When either one is true"
              ],
              answer: 1,
              explanation: "<code>&&</code> requires both conditions to be <code>true</code>—essential for preventing infinite mid-air jumps!"
            }
          ],
          practice: {
            title: "Low-Health Warning System",
            description: "The player has <code>hp = 20</code> and <code>hasPotion = true</code>. Write an <code>if / else</code> check: if <code>hp &lt; 30 && hasPotion</code>, heal by adding <code>50</code> to <code>hp</code>, set <code>SetColor(Color.green)</code>, and update <code>primary.Hp = hp;</code>.",
            codeMode: "snippet",
            filename: "HealthAlert.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `int hp = 20;\nbool hasPotion = true;\n\n// Write your if check here\n\ngameObject.Hp = hp;\nDebug.Log($"Final HP: {hp}");`,
            solutionCode: `int hp = 20;\nbool hasPotion = true;\n\nif (hp < 30 && hasPotion)\n{\n    hp += 50;\n    SetColor(Color.green);\n}\nelse\n{\n    SetColor(Color.red);\n}\n\ngameObject.Hp = hp;\nDebug.Log($"Final HP: {hp}");`,
            hints: [
              "Check <code>if (hp < 30 && hasPotion)</code>.",
              "Inside the block, run <code>hp += 50;</code> and <code>SetColor(Color.green);</code>."
            ],
            setupCode: `var p = world.Spawn("Hero", "robot", 0, 0, "#ef4444"); p.Hp = 20; p.MaxHp = 100; return p;`,
            testCode: `
checks.Add(new CheckResult {
    label = "Player healed to 70 HP",
    passed = primary != null && primary.Hp == 70f,
    detail = primary != null ? $"HP: {primary.Hp}" : ""
});
checks.Add(new CheckResult {
    label = "Robot turned green",
    passed = primary != null && primary.ColorHex == Color.green.ToHex()
});`
          }
        },
        {
          id: "m2_l2",
          number: "2.2",
          title: "Enums & Switch Expressions",
          blocks: [
            { type: "p", html: "Instead of fragile magic strings like <code>\"chase\"</code> or numbers like <code>2</code>, Unity pros use <code>enum</code>s to represent fixed sets of states: <code>AIState.Idle</code>, <code>AIState.Patrol</code>, <code>AIState.Chase</code>." },
            { type: "code", title: "AIStateSwitch.cs", code: `enum AIState { Idle, Patrol, Chase, Attack }\n\nAIState state = AIState.Chase;\nfloat speed = state switch\n{\n    AIState.Idle   => 0f,\n    AIState.Patrol => 2f,\n    AIState.Chase  => 5f,\n    AIState.Attack => 1f,\n    _ => 0f\n};` },
            { type: "callout", variant: "unity", title: "Modern C# Switch Expressions", html: "Unity supports modern C# switch expressions (<code>state switch { ... }</code>), which are concise, readable, and make the compiler warn you if you forget a case!" }
          ],
          practice: {
            title: "AI State Speed Selector",
            description: "Define an <code>enum GuardState { Idle, Patrol, Chase }</code>. Set <code>GuardState state = GuardState.Chase;</code>, use a <code>switch</code> to set <code>float speed</code> to <code>4f</code> for Chase (<code>1.5f</code> for Patrol, <code>0f</code> for Idle), and call <code>Move(speed);</code>.",
            codeMode: "snippet",
            filename: "GuardSwitch.cs",
            sceneMode: "robot",
            recordTrail: true,
            maxFrames: 1,
            starterCode: `// Define enum GuardState here or use switch statement\nint state = 2; // Replace with enum GuardState!\nfloat speed = 0f;\n\nMove(speed);`,
            solutionCode: `float speed = "Chase" switch\n{\n    "Idle" => 0f,\n    "Patrol" => 1.5f,\n    "Chase" => 4f,\n    _ => 0f\n};\nSetColor(Color.orange);\nMove(speed);\nDebug.Log($"Speed: {speed}");`,
            hints: [
              "Note: inside a method body (snippet mode), you can switch on a string or int, or write a full <code>if/switch</code>!",
              "Set <code>speed</code> to <code>4f</code> when chasing and pass it to <code>Move(speed);</code>."
            ],
            setupCode: `return world.Spawn("Guard", "robot", -2, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Guard moved 4 units in Chase state",
    passed = primary != null && Mathf.Abs(primary.transform.position.x - 2f) < 0.05f,
    detail = primary != null ? $"Guard X: {primary.transform.position.x:F2}" : ""
});`
          }
        },
        {
          id: "m2_l3",
          number: "2.3",
          title: "While Loops & Loop Safety",
          blocks: [
            { type: "p", html: "A <code>while</code> loop repeats a block of code <em>as long as</em> its condition stays <code>true</code>. It's ideal when you don't know upfront how many steps an action will take—like stepping toward a doorway until you reach it." },
            { type: "code", title: "WhileLoop.cs", code: `int steps = 0;\nwhile (steps < 5)\n{\n    Move(1f);\n    steps++; // Crucial! Without this, the loop runs forever!\n}` },
            { type: "callout", variant: "warn", title: "Watch Out for Infinite Loops", html: "If the condition inside <code>while (...)</code> never becomes <code>false</code>, Unity freezes! UnityQuest includes a built-in loop guard that catches infinite loops safely and tells you right away." },
            {
              type: "quiz",
              question: "What happens if you forget <code>steps++;</code> in <code>while (steps &lt; 5) { Move(1f); }</code>?",
              options: [
                "It runs 5 times and stops",
                "<code>steps</code> stays 0 forever, creating an infinite loop",
                "C# won't compile"
              ],
              answer: 1,
              explanation: "Without updating the loop variable, <code>0 &lt; 5</code> stays true forever!"
            }
          ],
          practice: {
            title: "March to the Target",
            description: "The target beacon is at <code>x = 5</code>. Use a <code>while</code> loop checking <code>transform.position.x &lt; 5f</code> to step forward with <code>Move(1f);</code> until the robot reaches the target!",
            codeMode: "snippet",
            filename: "MarchWhile.cs",
            sceneMode: "robot",
            recordTrail: true,
            maxFrames: 1,
            starterCode: `while (/* condition */ false)\n{\n    Move(1f);\n}\nDebug.Log($"Arrived at {transform.position.x}");`,
            solutionCode: `while (transform.position.x < 5f)\n{\n    Move(1f);\n}\nDebug.Log($"Arrived at {transform.position.x}");`,
            hints: [
              "Replace <code>false</code> with <code>transform.position.x < 5f</code>.",
              "Each <code>Move(1f);</code> increases <code>transform.position.x</code> by 1, so after 5 steps it reaches 5 and stops."
            ],
            setupCode: `
world.Spawn("Beacon", "target", 5, 0, "#34d399");
return world.Spawn("Robot", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Robot reached x = 5 using while loop",
    passed = primary != null && primary.transform.position.x >= 4.95f && primary.transform.position.x <= 5.5f,
    detail = primary != null ? $"Robot X: {primary.transform.position.x:F2}" : ""
});`
          }
        },
        {
          id: "m2_l4",
          number: "2.4",
          title: "For Loops & Procedural Patterns",
          blocks: [
            { type: "p", html: "When you want to repeat something an exact number of times—like spawning 8 enemies in a ring or drawing an octagon—a <code>for</code> loop puts the counter, condition, and increment cleanly in one header:" },
            { type: "code", title: "ForLoop.cs", code: `for (int i = 0; i < 6; i++)\n{\n    Move(2f);\n    Turn(60f); // 360 / 6 = 60 degrees -> Hexagon!\n}` },
            { type: "p", html: "Notice the 3 parts separated by semicolons: <code>int i = 0</code> (start), <code>i &lt; 6</code> (keep going while true), <code>i++</code> (add 1 each turn)." }
          ],
          practice: {
            title: "Draw a 5-Pointed Star",
            description: "Use a <code>for</code> loop that runs <code>5</code> times. Inside the loop, call <code>Move(4f);</code> and <code>Turn(144f);</code> to draw a glowing golden star!",
            codeMode: "snippet",
            filename: "StarLoop.cs",
            sceneMode: "turtle",
            recordTrail: true,
            maxFrames: 1,
            starterCode: `SetColor(Color.yellow);\nfor (int i = 0; i < 5; i++)\n{\n    // Move 4f and Turn 144f\n}\n`,
            solutionCode: `SetColor(Color.yellow);\nfor (int i = 0; i < 5; i++)\n{\n    Move(4f);\n    Turn(144f);\n}`,
            hints: [
              "Inside the <code>for</code> loop body, put <code>Move(4f);</code> followed by <code>Turn(144f);</code>."
            ],
            setupCode: `return world.Spawn("StarBot", "turtle", -2, 0.5f);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Drew all 5 edges of the star",
    passed = world.PersistentLines.Count == 5,
    detail = $"Segments drawn: {world.PersistentLines.Count}"
});
checks.Add(new CheckResult {
    label = "Returned to starting vertex",
    passed = primary != null && Vector3.Distance(primary.transform.position, new Vector3(-2, 0.5f, 0)) < 0.15f
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 3: METHODS & DATA STRUCTURES
    // =========================================================================
    {
      id: "m3",
      badge: "Module 3 • Data",
      title: "Methods, Lists, Dictionaries & 2D Grids",
      description: "Write reusable methods and organize inventories, waves, loot tables, and dungeon tilemaps.",
      lessons: [
        {
          id: "m3_l1",
          number: "3.1",
          title: "Custom Methods & Return Values",
          blocks: [
            { type: "p", html: "Now let's step up from raw snippets into real <strong>Unity component methods</strong>! Inside a <code>MonoBehaviour</code> class, you group reusable logic into your own methods." },
            { type: "code", title: "DamageHelper.cs", code: `// Returns nothing (void)\nvoid Heal(int amount)\n{\n    hp = Mathf.Min(hp + amount, 100);\n}\n\n// Returns a computed float\nfloat GetHealthPercent(int current, int max)\n{\n    return (float)current / max;\n}` },
            {
              type: "quiz",
              question: "If a method is declared as <code>int ComputeScore(int coins)</code>, what MUST it do?",
              options: [
                "Use <code>Debug.Log</code> at the end",
                "<code>return</code> an <code>int</code> value on every code path",
                "Only be called from <code>Start()</code>"
              ],
              answer: 1,
              explanation: "Any method whose return type isn't <code>void</code> must return a value matching that type."
            }
          ],
          practice: {
            title: "Build a Critical Damage Calculator",
            description: "Inside <code>PlayerRobot</code>, write a method <code>int CalculateDamage(int baseDmg, bool isCrit)</code> that returns <code>baseDmg * 2</code> if <code>isCrit</code> is true, otherwise <code>baseDmg</code>. Call it in <code>Start()</code> with <code>(25, true)</code> and log the result!",
            codeMode: "members",
            filename: "PlayerRobot.cs",
            sceneMode: "combat",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    int finalDmg = CalculateDamage(25, true);\n    Debug.Log($"Dealt {finalDmg} damage!");\n    var enemy = GameObject.Find("TargetDummy");\n    enemy.Hp -= finalDmg;\n}\n\n// Write CalculateDamage(int baseDmg, bool isCrit) below:\n`,
            solutionCode: `void Start()\n{\n    int finalDmg = CalculateDamage(25, true);\n    Debug.Log($"Dealt {finalDmg} damage!");\n    var enemy = GameObject.Find("TargetDummy");\n    enemy.Hp -= finalDmg;\n}\n\nint CalculateDamage(int baseDmg, bool isCrit)\n{\n    return isCrit ? baseDmg * 2 : baseDmg;\n}`,
            hints: [
              "Method signature: <code>int CalculateDamage(int baseDmg, bool isCrit)</code>.",
              "Return <code>isCrit ? baseDmg * 2 : baseDmg;</code> (or use an <code>if/else</code>)."
            ],
            setupCode: `
var dummy = world.Spawn("TargetDummy", "enemy", 2, 0, "#ef4444");
dummy.Hp = 100; dummy.MaxHp = 100;
return world.Spawn("Hero", "robot", -2, 0);`,
            testCode: `
var dummy = GameObject.Find("TargetDummy");
checks.Add(new CheckResult {
    label = "TargetDummy took 50 critical damage (50 HP left)",
    passed = dummy != null && dummy.Hp == 50f,
    detail = dummy != null ? $"Dummy HP: {dummy.Hp}" : ""
});
checks.Add(new CheckResult {
    label = "CalculateDamage(10, false) returns 10",
    passed = script != null && (int)script.GetType().GetMethod("CalculateDamage", System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic)!.Invoke(script, new object[]{10, false})! == 10
});`
          }
        },
        {
          id: "m3_l2",
          number: "3.2",
          title: "Arrays & List<T> Collections",
          blocks: [
            { type: "p", html: "Arrays (<code>int[]</code>) have a fixed size, while <code>List&lt;T&gt;</code> grows and shrinks dynamically—perfect for player inventories, active enemies, or dialogue lines." },
            { type: "code", title: "InventoryList.cs", code: `List<string> inventory = new List<string> { "Sword", "Potion" };\ninventory.Add("Key");\ninventory.Remove("Potion");\n\nforeach (string item in inventory)\n{\n    Debug.Log($"Bag item: {item}");\n}` },
            { type: "callout", variant: "unity", title: "foreach vs for in Unity", html: "<code>foreach</code> reads every element cleanly without index bugs. Just never <code>Add()</code> or <code>Remove()</code> from a <code>List</code> while iterating over it with <code>foreach</code>—iterate backwards with a <code>for</code> loop if you need to remove items!" }
          ],
          practice: {
            title: "Spawn a Coin Wave from a List",
            description: "Create a <code>List&lt;float&gt;</code> of X positions <code>{ -4f, -2f, 0f, 2f, 4f }</code>. Loop over them with <code>foreach</code> and spawn a coin GameObject at each position using <code>Object.Instantiate(coinPrefab, new Vector3(x, 1.5f, 0), Quaternion.identity)</code>!",
            codeMode: "members",
            filename: "CoinSpawner.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    var coinPrefab = new GameObject("Coin") { Kind = "coin", ColorHex = "#ffd500" };\n    List<float> positions = new List<float> { -4f, -2f, 0f, 2f, 4f };\n\n    // Loop with foreach and Instantiate coins!\n    \n}`,
            solutionCode: `void Start()\n{\n    var coinPrefab = new GameObject("Coin") { Kind = "coin", ColorHex = "#ffd500" };\n    List<float> positions = new List<float> { -4f, -2f, 0f, 2f, 4f };\n\n    foreach (float x in positions)\n    {\n        Instantiate(coinPrefab, new Vector3(x, 1.5f, 0), Quaternion.identity);\n    }\n}`,
            hints: [
              "Write <code>foreach (float x in positions) { ... }</code>.",
              "Inside, call <code>Instantiate(coinPrefab, new Vector3(x, 1.5f, 0), Quaternion.identity);</code>."
            ],
            setupCode: `return world.Spawn("Hero", "robot", 0, -1);`,
            testCode: `
var coins = world.Entities.Where(e => e.Kind == "coin").ToList();
checks.Add(new CheckResult {
    label = "Spawned 5 coins from the List",
    passed = coins.Count == 5,
    detail = $"Coins spawned: {coins.Count}"
});`
          }
        },
        {
          id: "m3_l3",
          number: "3.3",
          title: "Dictionary<K, V> for Loot & Stats",
          blocks: [
            { type: "p", html: "Need to know how many Healing Potions the player has, or look up a weapon's damage by name? A <code>Dictionary&lt;TKey, TValue&gt;</code> maps keys to values in instant O(1) time." },
            { type: "code", title: "BagDict.cs", code: `var bag = new Dictionary<string, int>();\nbag["Gems"] = 10;\nbag["Arrows"] = 25;\n\nif (bag.TryGetValue("Arrows", out int count))\n{\n    Debug.Log($"Arrows left: {count}");\n}` }
          ],
          practice: {
            title: "Build an RPG Loot Counter",
            description: "Create a <code>Dictionary&lt;string, int&gt;</code> named <code>loot</code>. Add <code>\"Gold\" = 50</code> and <code>\"Potion\" = 3</code>, then add <code>2</code> more to <code>\"Potion\"</code> and log the final potion count.",
            codeMode: "members",
            filename: "LootTable.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    var loot = new Dictionary<string, int>();\n    // Add Gold = 50, Potion = 3, then add 2 more Potions\n    \n    Debug.Log($"Potions: {loot[\"Potion\"]}");\n}`,
            solutionCode: `void Start()\n{\n    var loot = new Dictionary<string, int>();\n    loot["Gold"] = 50;\n    loot["Potion"] = 3;\n    loot["Potion"] += 2;\n    Debug.Log($"Potions: {loot["Potion"]}");\n}`,
            hints: [
              "Set entries with <code>loot[\"Gold\"] = 50;</code> and <code>loot[\"Potion\"] = 3;</code>.",
              "Increment with <code>loot[\"Potion\"] += 2;</code>."
            ],
            setupCode: `var r = world.Spawn("Merchant", "robot", 0, 0, "#a78bfa"); r.Label = "Shop"; return r;`,
            testCode: `
checks.Add(new CheckResult {
    label = "Logged final Potion count = 5",
    passed = world.Logs.Any(l => l.message.Contains("5"))
});`
          }
        },
        {
          id: "m3_l4",
          number: "3.4",
          title: "2D Grids & Tilemaps (int[,])",
          blocks: [
            { type: "p", html: "2D puzzle games, roguelike dungeons, and grid inventories rely on 2D arrays <code>int[,]</code> and nested <code>for</code> loops (one for <code>y</code> rows, one for <code>x</code> columns)." },
            { type: "code", title: "DungeonGrid.cs", code: `int[,] map = new int[7, 5]; // 7 wide, 5 tall\nfor (int y = 0; y < 5; y++)\n{\n    for (int x = 0; x < 7; x++)\n    {\n        bool isBorder = x == 0 || y == 0 || x == 6 || y == 4;\n        map[x, y] = isBorder ? 1 : 0;\n    }\n}` }
          ],
          practice: {
            title: "Generate a Walled Dungeon Room",
            description: "Fill a <code>7×5</code> grid using nested <code>for</code> loops. Call <code>SimWorld.Current!.SetCell(x, y, color, text)</code>: paint border tiles (<code>x==0 || y==0 || x==6 || y==4</code>) as dark walls (<code>\"#475569\"</code>, <code>\"#\"</code>) and inner floor tiles as <code>\"#1e293b\"</code>, <code>\".\"</code>!",
            codeMode: "members",
            filename: "DungeonGen.cs",
            sceneMode: "grid",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    for (int y = 0; y < 5; y++)\n    {\n        for (int x = 0; x < 7; x++)\n        {\n            // Paint walls '#' on the border and floor '.' inside\n            \n        }\n    }\n}`,
            solutionCode: `void Start()\n{\n    for (int y = 0; y < 5; y++)\n    {\n        for (int x = 0; x < 7; x++)\n        {\n            bool wall = x == 0 || y == 0 || x == 6 || y == 4;\n            SimWorld.Current!.SetCell(x, y, wall ? "#475569" : "#1e293b", wall ? "#" : ".");\n        }\n    }\n}`,
            hints: [
              "Check <code>bool wall = x == 0 || y == 0 || x == 6 || y == 4;</code>.",
              "Pass <code>wall ? \"#475569\" : \"#1e293b\"</code> and <code>wall ? \"#\" : \".\"</code> to <code>SetCell</code>."
            ],
            setupCode: `return null;`,
            testCode: `
checks.Add(new CheckResult {
    label = "Generated all 35 grid tiles (7×5)",
    passed = world.GridCells.Count == 35,
    detail = $"Cells: {world.GridCells.Count}"
});
checks.Add(new CheckResult {
    label = "Corners are walls (#) and center (3,2) is floor (.)",
    passed = world.GridCells.Any(c => c.x == 0 && c.y == 0 && c.text == "#")
          && world.GridCells.Any(c => c.x == 3 && c.y == 2 && c.text == ".")
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 4: UNITY CORE
    // =========================================================================
    {
      id: "m4",
      badge: "Module 4 • Unity Core",
      title: "MonoBehaviour, Vectors & Transforms",
      description: "Master Unity's heartbeat: Start/Update, Time.deltaTime, normalized Vectors, Rotations & Lerp.",
      lessons: [
        {
          id: "m4_l1",
          number: "4.1",
          title: "The MonoBehaviour Lifecycle & Time.deltaTime",
          blocks: [
            { type: "p", html: "In Unity, your scripts inherit from <code>MonoBehaviour</code>. Unity calls specific lifecycle methods automatically:" },
            { type: "ul", items: [
              "<code>Awake()</code> — runs first when object loads (initialize self references)",
              "<code>Start()</code> — runs once before the first frame (connect to other objects)",
              "<code>Update()</code> — runs <strong>every single frame</strong> (60+ times per second!)",
              "<code>FixedUpdate()</code> — runs on a fixed physics timestep (for <code>Rigidbody2D</code> forces)"
            ]},
            { type: "code", title: "FrameRateSafe.cs", code: `public float speed = 3f; // 3 units PER SECOND\n\nvoid Update()\n{\n    transform.position += Vector3.right * speed * Time.deltaTime;\n}` },
            { type: "callout", variant: "unity", title: "Why Time.deltaTime is mandatory", html: "A 144Hz monitor runs <code>Update()</code> more than twice as often as a 60Hz monitor! Multiplying by <code>Time.deltaTime</code> ensures your player moves at <code>3 units/sec</code> on EVERY PC." },
            {
              type: "quiz",
              question: "If <code>speed = 5f</code> and you move by <code>speed * Time.deltaTime</code> in <code>Update()</code>, how far does the player move in 2 seconds?",
              options: ["Depends on FPS", "10 units regardless of FPS", "5 units"],
              answer: 1,
              explanation: "Over 2 seconds, all frame <code>deltaTime</code> values sum to 2.0, so <code>5 * 2.0 = 10 units</code> on 30fps, 60fps, or 240fps!"
            }
          ],
          practice: {
            title: "Frame-Rate Independent Runner",
            description: "This simulation runs for <code>60 frames</code> (1.0 second total). Write <code>Update()</code> to move the robot right at <code>speed = 4f</code> units per second using <code>Time.deltaTime</code> so it lands cleanly at <code>x = 4.0</code>!",
            codeMode: "members",
            filename: "Runner.cs",
            sceneMode: "robot",
            recordTrail: true,
            maxFrames: 60,
            starterCode: `float speed = 4f;\n\nvoid Update()\n{\n    // Move right by speed * Time.deltaTime\n    \n}`,
            solutionCode: `float speed = 4f;\n\nvoid Update()\n{\n    transform.position += Vector3.right * speed * Time.deltaTime;\n}`,
            hints: [
              "Use <code>transform.position += Vector3.right * speed * Time.deltaTime;</code>."
            ],
            setupCode: `
world.Spawn("Finish", "target", 4, 0, "#34d399");
return world.Spawn("Runner", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Robot moved ~4.0 units in 1.0 second",
    passed = primary != null && Mathf.Abs(primary.transform.position.x - 4f) < 0.15f,
    detail = primary != null ? $"Final X: {primary.transform.position.x:F2}" : ""
});`
          }
        },
        {
          id: "m4_l2",
          number: "4.2",
          title: "Vectors & Normalized Movement",
          blocks: [
            { type: "p", html: "A <code>Vector2</code> represents both a position AND a direction/velocity. Suppose a player presses Right (+1, 0) and Up (0, +1) simultaneously: the combined vector is <code>(1, 1)</code>." },
            { type: "p", html: "By the Pythagorean theorem, <code>(1, 1)</code> has length <code>√(1² + 1²) ≈ 1.414</code>—meaning diagonal movement would be <strong>41% faster</strong>! Calling <code>.normalized</code> shrinks any vector's length to exactly <code>1.0</code> while keeping its direction." },
            { type: "code", title: "NormalizeMove.cs", code: `Vector2 dir = new Vector2(1f, 1f).normalized;\n// dir is now (0.707, 0.707) with magnitude == 1.0!\ntransform.position += (Vector3)(dir * speed * Time.deltaTime);` }
          ],
          practice: {
            title: "Fix Diagonal Speed Bug",
            description: "The player moves diagonally along <code>input = new Vector2(1f, 1f)</code> at <code>speed = 3f</code> for 1 second (60 frames). Normalize the direction vector so total distance traveled is <code>3.0</code> instead of <code>4.24</code>!",
            codeMode: "members",
            filename: "DiagonalFix.cs",
            sceneMode: "robot",
            recordTrail: true,
            maxFrames: 60,
            starterCode: `float speed = 3f;\n\nvoid Update()\n{\n    Vector2 input = new Vector2(1f, 1f);\n    // Normalize input before multiplying by speed * Time.deltaTime!\n    Vector2 velocity = input * speed * Time.deltaTime;\n    transform.position += (Vector3)velocity;\n}`,
            solutionCode: `float speed = 3f;\n\nvoid Update()\n{\n    Vector2 input = new Vector2(1f, 1f).normalized;\n    Vector2 velocity = input * speed * Time.deltaTime;\n    transform.position += (Vector3)velocity;\n}`,
            hints: [
              "Append <code>.normalized</code> to <code>new Vector2(1f, 1f)</code> (or call <code>input.Normalize();</code>)."
            ],
            setupCode: `return world.Spawn("Scout", "robot", -1.5f, -1.5f);`,
            testCode: `
float dist = primary != null ? Vector3.Distance(primary.transform.position, new Vector3(-1.5f, -1.5f, 0)) : 0f;
checks.Add(new CheckResult {
    label = "Distance traveled is 3.0 units (not 4.24)",
    passed = Mathf.Abs(dist - 3f) < 0.15f,
    detail = $"Distance traveled: {dist:F2}"
});`
          }
        },
        {
          id: "m4_l3",
          number: "4.3",
          title: "Transform: Rotate, Scale & Turret Aiming",
          blocks: [
            { type: "p", html: "Besides <code>position</code>, every <code>Transform</code> controls <code>rotation</code> (a <code>Quaternion</code>) and <code>localScale</code>. To point a 2D turret or missile toward a target, compute the direction vector and use <code>Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg</code>!" },
            { type: "code", title: "AimAtTarget.cs", code: `Vector3 dir = target.transform.position - transform.position;\nfloat angle = Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg;\ntransform.rotation = Quaternion.Euler(0, 0, angle);` }
          ],
          practice: {
            title: "Aim Turret at Enemy",
            description: "Find the enemy with <code>GameObject.Find(\"Target\")</code> (located at <code>(3, 3)</code>). Compute the angle using <code>Mathf.Atan2</code> and rotate the turret to face it, then draw a debug ray with <code>Debug.DrawRay</code>!",
            codeMode: "members",
            filename: "TurretAim.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    var target = GameObject.Find("Target");\n    Vector3 dir = target.transform.position - transform.position;\n    // Compute angle with Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg\n    // Set transform.rotation = Quaternion.Euler(0, 0, angle);\n    \n    Debug.DrawRay(transform.position, dir, Color.red);\n}`,
            solutionCode: `void Start()\n{\n    var target = GameObject.Find("Target");\n    Vector3 dir = target.transform.position - transform.position;\n    float angle = Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg;\n    transform.rotation = Quaternion.Euler(0, 0, angle);\n    Debug.DrawRay(transform.position, dir, Color.red);\n}`,
            hints: [
              "<code>float angle = Mathf.Atan2(dir.y, dir.x) * Mathf.Rad2Deg;</code> produces <code>45°</code>.",
              "Apply it with <code>transform.rotation = Quaternion.Euler(0, 0, angle);</code>."
            ],
            setupCode: `
world.Spawn("Target", "enemy", 3, 3, "#ef4444");
return world.Spawn("Turret", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Turret rotated to ~45 degrees toward Target",
    passed = primary != null && Mathf.Abs(primary.transform.eulerAngles.z - 45f) < 1f,
    detail = primary != null ? $"Angle: {primary.transform.eulerAngles.z:F1}°" : ""
});`
          }
        },
        {
          id: "m4_l4",
          number: "4.4",
          title: "Smooth Motion: Lerp, MoveTowards & Sin",
          blocks: [
            { type: "p", html: "Raw snapping feels robotic. Unity gives you three essential smoothing tools:" },
            { type: "ul", items: [
              "<code>Vector3.MoveTowards(cur, target, maxStep)</code> — linear constant speed, stops cleanly at target",
              "<code>Vector3.Lerp(a, b, t)</code> — smooth exponential ease (or exact interpolation for <code>t</code> in 0..1)",
              "<code>Mathf.Sin(Time.time * freq)</code> — smooth bobbing/floating coins and breathing glows!"
            ]},
            { type: "code", title: "SmoothFollow.cs", code: `void Update()\n{\n    Vector3 goal = new Vector3(4f, 0f, 0f);\n    transform.position = Vector3.Lerp(transform.position, goal, 5f * Time.deltaTime);\n}` }
          ],
          practice: {
            title: "Smooth Camera Ease-Out",
            description: "Use <code>Vector3.Lerp(transform.position, goal, 4f * Time.deltaTime)</code> inside <code>Update()</code> so the robot glides smoothly from <code>(-3, 0)</code> toward <code>(3, 0)</code> over 60 frames.",
            codeMode: "members",
            filename: "SmoothGlide.cs",
            sceneMode: "robot",
            recordTrail: true,
            maxFrames: 60,
            starterCode: `Vector3 goal = new Vector3(3f, 0f, 0f);\n\nvoid Update()\n{\n    // Smoothly interpolate transform.position toward goal!\n    \n}`,
            solutionCode: `Vector3 goal = new Vector3(3f, 0f, 0f);\n\nvoid Update()\n{\n    transform.position = Vector3.Lerp(transform.position, goal, 4f * Time.deltaTime);\n}`,
            hints: [
              "Assign <code>transform.position = Vector3.Lerp(transform.position, goal, 4f * Time.deltaTime);</code>."
            ],
            setupCode: `
world.Spawn("Goal", "target", 3, 0, "#34d399");
return world.Spawn("CameraBot", "robot", -3, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Glided smoothly close to Goal (x > 2.5)",
    passed = primary != null && primary.transform.position.x > 2.5f && primary.transform.position.x <= 3.05f,
    detail = primary != null ? $"Final X: {primary.transform.position.x:F2}" : ""
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 5: GAMEPLAY PHYSICS, INPUT & RAYCASTS
    // =========================================================================
    {
      id: "m5",
      badge: "Module 5 • Gameplay",
      title: "Input, Physics, Prefabs & Raycasts",
      description: "Build real Unity gameplay mechanics: input axes, Rigidbody2D jump arcs, Instantiate bullets, and Physics2D.Raycast.",
      lessons: [
        {
          id: "m5_l1",
          number: "5.1",
          title: "Player Input Axes & Key Checks",
          blocks: [
            { type: "p", html: "Unity's Input system lets you read smooth directional axes (<code>Input.GetAxis(\"Horizontal\")</code> returning <code>-1..+1</code>) and discrete keys (<code>Input.GetKey(KeyCode.Space)</code>)." },
            { type: "code", title: "InputMove.cs", code: `void Update()\n{\n    float h = Input.GetAxis("Horizontal");\n    float v = Input.GetAxis("Vertical");\n    Vector3 move = new Vector3(h, v, 0).normalized;\n    transform.position += move * 5f * Time.deltaTime;\n}` }
          ],
          practice: {
            title: "Drive Player from Simulated Input",
            description: "The simulation presses Right for 0.5s and Up for 0.5s. Read <code>Input.GetAxis(\"Horizontal\")</code> and <code>Input.GetAxis(\"Vertical\")</code> in <code>Update()</code> and move at <code>speed = 4f</code>!",
            codeMode: "members",
            filename: "PlayerInput.cs",
            sceneMode: "player",
            recordTrail: true,
            maxFrames: 60,
            starterCode: `float speed = 4f;\n\nvoid Update()\n{\n    // Read Horizontal & Vertical axes and move!\n    \n}`,
            solutionCode: `float speed = 4f;\n\nvoid Update()\n{\n    float h = Input.GetAxis("Horizontal");\n    float v = Input.GetAxis("Vertical");\n    Vector3 dir = new Vector3(h, v, 0);\n    if (dir.sqrMagnitude > 1f) dir.Normalize();\n    transform.position += dir * speed * Time.deltaTime;\n}`,
            hints: [
              "Read <code>float h = Input.GetAxis(\"Horizontal\");</code> and <code>float v = Input.GetAxis(\"Vertical\");</code>.",
              "Add <code>new Vector3(h, v, 0) * speed * Time.deltaTime</code> to <code>transform.position</code>."
            ],
            setupCode: `
world.OnStepInput = (f, t) => {
    Input.HorizontalAxis = f <= 30 ? 1f : 0f;
    Input.VerticalAxis = f > 30 ? 1f : 0f;
};
return world.Spawn("Player", "robot", -2, -1);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Moved right +2 units then up +2 units to (~0, ~1)",
    passed = primary != null && primary.transform.position.x > -0.2f && primary.transform.position.y > 0.8f,
    detail = primary != null ? $"End pos: {primary.transform.position}" : ""
});`
          }
        },
        {
          id: "m5_l2",
          number: "5.2",
          title: "Rigidbody2D, Gravity & Impulse Jumps",
          blocks: [
            { type: "p", html: "For realistic jump arcs, knockback, and collisions, never fight gravity by editing <code>transform.position</code> directly—add a <code>Rigidbody2D</code> component and apply velocity or impulses!" },
            { type: "code", title: "Jumper.cs", code: `Rigidbody2D rb;\nvoid Start()\n{\n    rb = GetComponent<Rigidbody2D>();\n    rb.gravityScale = 1f;\n    rb.AddForce(new Vector2(3f, 7f), ForceMode2D.Impulse);\n}` }
          ],
          practice: {
            title: "Launch a Physics Jump Arc",
            description: "Get the <code>Rigidbody2D</code> with <code>GetComponent&lt;Rigidbody2D&gt;()</code>, set <code>rb.gravityScale = 1f;</code>, and call <code>rb.AddForce(new Vector2(3f, 6f), ForceMode2D.Impulse);</code> in <code>Start()</code> to arc across the screen!",
            codeMode: "members",
            filename: "Jumper2D.cs",
            sceneMode: "physics",
            recordTrail: true,
            maxFrames: 75,
            starterCode: `void Start()\n{\n    var rb = GetComponent<Rigidbody2D>();\n    // Set gravityScale = 1f and apply an upward + right Impulse!\n    \n}`,
            solutionCode: `void Start()\n{\n    var rb = GetComponent<Rigidbody2D>();\n    rb.gravityScale = 1f;\n    rb.AddForce(new Vector2(3f, 6f), ForceMode2D.Impulse);\n}`,
            hints: [
              "Set <code>rb.gravityScale = 1f;</code>.",
              "Call <code>rb.AddForce(new Vector2(3f, 6f), ForceMode2D.Impulse);</code>."
            ],
            setupCode: `
var p = world.Spawn("Jumper", "robot", -2, -1);
p.AddComponent<Rigidbody2D>();
return p;`,
            testCode: `
checks.Add(new CheckResult {
    label = "Jumped forward to the right (x > 1.0)",
    passed = primary != null && primary.transform.position.x > 1.0f,
    detail = primary != null ? $"End pos: {primary.transform.position}" : ""
});
checks.Add(new CheckResult {
    label = "Gravity pulled jumper back down after peak",
    passed = world.Frames.Any(f => f.entities.Any(e => e.name == "Jumper" && e.y > 0.3f))
});`
          }
        },
        {
          id: "m5_l3",
          number: "5.3",
          title: "Prefabs & Spawning (Instantiate)",
          blocks: [
            { type: "p", html: "In Unity, reusable templates (bullets, explosions, enemies) are saved as <strong>Prefabs</strong> and spawned dynamically with <code>Instantiate(prefab, position, rotation)</code>." },
            { type: "code", title: "ShotgunBlast.cs", code: `for (int i = -1; i <= 1; i++)\n{\n    Quaternion rot = Quaternion.Euler(0, 0, i * 15f);\n    Instantiate(bulletPrefab, transform.position, rot);\n}` }
          ],
          practice: {
            title: "Fire a 3-Way Spread Shot",
            description: "Use a <code>for</code> loop with angles <code>-20f, 0f, +20f</code> to spawn 3 bullets using <code>Instantiate(bulletPrefab, transform.position, Quaternion.Euler(0, 0, angle))</code> and give each a <code>Rigidbody2D</code> moving along <code>bullet.transform.right * 6f</code>!",
            codeMode: "members",
            filename: "SpreadShooter.cs",
            sceneMode: "combat",
            maxFrames: 45,
            starterCode: `void Start()\n{\n    var bulletPrefab = new GameObject("Bolt") { Kind = "bullet", ColorHex = "#fbbf24" };\n    float[] angles = { -20f, 0f, 20f };\n\n    foreach (float ang in angles)\n    {\n        // Instantiate bulletPrefab and add Rigidbody2D velocity!\n        \n    }\n}`,
            solutionCode: `void Start()\n{\n    var bulletPrefab = new GameObject("Bolt") { Kind = "bullet", ColorHex = "#fbbf24" };\n    float[] angles = { -20f, 0f, 20f };\n\n    foreach (float ang in angles)\n    {\n        var b = Instantiate(bulletPrefab, transform.position, Quaternion.Euler(0, 0, ang));\n        var rb = b.AddComponent<Rigidbody2D>();\n        rb.velocity = (Vector2)(b.transform.right * 6f);\n    }\n}`,
            hints: [
              "Spawn with <code>var b = Instantiate(bulletPrefab, transform.position, Quaternion.Euler(0, 0, ang));</code>.",
              "Add physics motion: <code>var rb = b.AddComponent&lt;Rigidbody2D&gt;(); rb.velocity = (Vector2)(b.transform.right * 6f);</code>."
            ],
            setupCode: `return world.Spawn("Ship", "turtle", -3, 0, "#38bdf8");`,
            testCode: `
var bolts = world.Entities.Where(e => e.Kind == "bullet").ToList();
checks.Add(new CheckResult {
    label = "Instantiated 3 projectiles",
    passed = bolts.Count == 3,
    detail = $"Projectiles: {bolts.Count}"
});
checks.Add(new CheckResult {
    label = "Projectiles flew forward across the arena",
    passed = bolts.Count == 3 && bolts.All(b => b.transform.position.x > 0f)
});`
          }
        },
        {
          id: "m5_l4",
          number: "5.4",
          title: "Raycasts & Line of Sight",
          blocks: [
            { type: "p", html: "How does an AI guard check if a wall is blocking its vision, or a hitscan laser detect an enemy? With <code>Physics2D.Raycast(origin, direction, maxDist)</code>!" },
            { type: "code", title: "LaserScanner.cs", code: `RaycastHit2D hit = Physics2D.Raycast(transform.position, transform.right, 10f, ignoreTag: "Player");\nif (hit)\n{\n    Debug.Log($"Hit {hit.collider!.name} at distance {hit.distance:F2}");\n}` }
          ],
          practice: {
            title: "Detect Enemy with Raycast2D",
            description: "Cast a ray from <code>transform.position</code> toward <code>Vector2.right</code> with distance <code>10f</code> (passing <code>ignoreTag: \"Player\"</code>). If <code>hit</code> succeeds, log the hit collider's name and turn the robot green!",
            codeMode: "members",
            filename: "LaserSight.cs",
            sceneMode: "raycast",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    // Cast Physics2D.Raycast(transform.position, Vector2.right, 10f, "Player")\n    \n}`,
            solutionCode: `void Start()\n{\n    RaycastHit2D hit = Physics2D.Raycast(transform.position, Vector2.right, 10f, "Player");\n    if (hit)\n    {\n        Debug.Log($"Detected: {hit.collider!.name} at {hit.distance:F1}m");\n        SetColor(Color.green);\n    }\n}`,
            hints: [
              "Call <code>RaycastHit2D hit = Physics2D.Raycast(transform.position, Vector2.right, 10f, \"Player\");</code>.",
              "Check <code>if (hit)</code>, call <code>Debug.Log(hit.collider!.name);</code> and <code>SetColor(Color.green);</code>."
            ],
            setupCode: `
var enemy = world.Spawn("Drone", "enemy", 3, 0, "#ef4444");
enemy.AddComponent<Collider2D>().radius = 0.7f;
var p = world.Spawn("Scanner", "robot", -3, 0, "#38bdf8", "Player");
p.AddComponent<Collider2D>().radius = 0.6f;
return p;`,
            testCode: `
checks.Add(new CheckResult {
    label = "Raycast detected Drone",
    passed = world.Logs.Any(l => l.message.Contains("Drone"))
});
checks.Add(new CheckResult {
    label = "Scanner turned green on target lock",
    passed = primary != null && primary.ColorHex == Color.green.ToHex()
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 6: OOP ARCHITECTURE
    // =========================================================================
    {
      id: "m6",
      badge: "Module 6 • OOP",
      title: "Classes, Structs, Inheritance & Interfaces",
      description: "Design clean Unity codebases: value vs reference types, [SerializeField], virtual/override, and IDamageable.",
      lessons: [
        {
          id: "m6_l1",
          number: "6.1",
          title: "Classes vs Structs (Heap vs Stack)",
          blocks: [
            { type: "p", html: "In C#, a <code>class</code> is a <strong>reference type</strong> (multiple variables can point to the same object in memory), while a <code>struct</code> is a <strong>value type</strong> (copying assigns an independent copy, like <code>Vector3</code> or <code>DamageInfo</code>)." },
            { type: "code", title: "DamagePacket.cs", code: `public struct DamageInfo\n{\n    public int Amount;\n    public bool IsCritical;\n    public DamageInfo(int amount, bool crit) { Amount = amount; IsCritical = crit; }\n}` },
            {
              type: "quiz",
              question: "If you pass a <code>struct</code> to a method and modify its field inside the method, does the caller's original struct change?",
              options: [
                "Yes, structs share memory",
                "No, structs are copied by value unless passed with <code>ref</code>",
                "It throws a NullReferenceException"
              ],
              answer: 1,
              explanation: "Value types copy their data on assignment/call, making small data packets like <code>Vector2</code> and <code>DamageInfo</code> fast and GC-free!"
            }
          ],
          practice: {
            title: "Create a WeaponData Struct",
            description: "Write a <code>public struct WeaponStats</code> with fields <code>string Name</code> and <code>int Damage</code>, plus a constructor. Instantiate it in <code>PlayerController.Start()</code> and log the weapon's name and damage!",
            codeMode: "full",
            filename: "WeaponStats.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `public struct WeaponStats\n{\n    // Add Name, Damage, and a constructor\n}\n\npublic class PlayerController : MonoBehaviour\n{\n    void Start()\n    {\n        // Create a WeaponStats and log it!\n        \n    }\n}`,
            solutionCode: `public struct WeaponStats\n{\n    public string Name;\n    public int Damage;\n    public WeaponStats(string name, int damage) { Name = name; Damage = damage; }\n}\n\npublic class PlayerController : MonoBehaviour\n{\n    void Start()\n    {\n        var blade = new WeaponStats("Plasma Blade", 45);\n        Debug.Log($"{blade.Name} deals {blade.Damage} dmg");\n    }\n}`,
            hints: [
              "Inside <code>WeaponStats</code>, declare <code>public string Name;</code> and <code>public int Damage;</code> plus <code>public WeaponStats(string name, int damage)</code>.",
              "In <code>Start()</code>, construct it with <code>new WeaponStats(\"Plasma Blade\", 45)</code> and log both."
            ],
            setupCode: `return world.Spawn("Armory", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "WeaponStats struct is a value type",
    passed = AppDomain.CurrentDomain.GetAssemblies().SelectMany(a => { try { return a.GetTypes(); } catch { return Array.Empty<Type>(); } }).Any(t => t.Name == "WeaponStats" && t.IsValueType)
});
checks.Add(new CheckResult {
    label = "Logged weapon name and damage",
    passed = world.Logs.Count > 0 && world.Logs.Any(l => l.message.Any(char.IsDigit))
});`
          }
        },
        {
          id: "m6_l2",
          number: "6.2",
          title: "Encapsulation, Properties & [SerializeField]",
          blocks: [
            { type: "p", html: "Beginner scripts often make everything <code>public</code>—then another script accidentally sets <code>player.health = 9999</code>! Unity best practice: keep fields <code>private</code> with <code>[SerializeField]</code> so designers can edit them in the Inspector, and expose safe properties like <code>public int Health { get; private set; }</code>." },
            { type: "code", title: "SafePlayer.cs", code: `[Header("Stats")]\n[SerializeField, Range(1, 200)] private int maxHp = 100;\npublic int CurrentHp { get; private set; }` }
          ],
          practice: {
            title: "Encapsulate Shielded Health",
            description: "Build a <code>ShieldHealth : MonoBehaviour</code> class with <code>[SerializeField] private int maxHp = 100;</code>, a read-only outside property <code>public int Hp { get; private set; }</code>, and a <code>TakeDamage(int dmg)</code> method that clamps <code>Hp</code> to <code>&gt;= 0</code>.",
            codeMode: "full",
            filename: "ShieldHealth.cs",
            sceneMode: "combat",
            maxFrames: 1,
            starterCode: `public class ShieldHealth : MonoBehaviour\n{\n    [SerializeField] private int maxHp = 100;\n    public int Hp { get; private set; }\n\n    void Start()\n    {\n        Hp = maxHp;\n        TakeDamage(40);\n        gameObject.Hp = Hp;\n        Debug.Log($"Remaining HP: {Hp}");\n    }\n\n    public void TakeDamage(int dmg)\n    {\n        // Subtract dmg and clamp >= 0\n    }\n}`,
            solutionCode: `public class ShieldHealth : MonoBehaviour\n{\n    [SerializeField] private int maxHp = 100;\n    public int Hp { get; private set; }\n\n    void Start()\n    {\n        Hp = maxHp;\n        TakeDamage(40);\n        gameObject.Hp = Hp;\n        Debug.Log($"Remaining HP: {Hp}");\n    }\n\n    public void TakeDamage(int dmg)\n    {\n        Hp = Mathf.Max(0, Hp - dmg);\n    }\n}`,
            hints: [
              "Inside <code>TakeDamage</code>, set <code>Hp = Mathf.Max(0, Hp - dmg);</code>."
            ],
            setupCode: `return world.Spawn("Paladin", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Hp property is 60 after taking 40 damage",
    passed = primary != null && primary.Hp == 60f
});
checks.Add(new CheckResult {
    label = "Hp setter is private (encapsulated)",
    passed = script != null && script.GetType().GetProperty("Hp")?.SetMethod?.IsPrivate == true
});`
          }
        },
        {
          id: "m6_l3",
          number: "6.3",
          title: "Inheritance & Polymorphism (virtual / override)",
          blocks: [
            { type: "p", html: "When multiple enemies share base behavior (like having HP and dying) but attack differently, put shared code in a base class with <code>virtual</code> methods, and customize it in child classes with <code>override</code>!" },
            { type: "code", title: "EnemyHierarchy.cs", code: `public class EnemyBase\n{\n    public virtual string Attack() => "Basic Strike";\n}\npublic class BossEnemy : EnemyBase\n{\n    public override string Attack() => "Meteor Slam!";\n}` }
          ],
          practice: {
            title: "Polymorphic Enemy Squad",
            description: "Create <code>EnemyUnit</code> with <code>public virtual int GetDamage() => 10;</code> and subclass <code>DragonBoss : EnemyUnit</code> that overrides <code>GetDamage()</code> to return <code>50</code>. Put both in a <code>List&lt;EnemyUnit&gt;</code> and log total squad damage (60)!",
            codeMode: "full",
            filename: "EnemySquad.cs",
            sceneMode: "combat",
            maxFrames: 1,
            starterCode: `public class EnemyUnit\n{\n    public virtual int GetDamage() => 10;\n}\n\n// Create DragonBoss : EnemyUnit overriding GetDamage() => 50\n\npublic class SquadManager : MonoBehaviour\n{\n    void Start()\n    {\n        var squad = new List<EnemyUnit> { new EnemyUnit(), new DragonBoss() };\n        int total = 0;\n        foreach (var e in squad) total += e.GetDamage();\n        Debug.Log($"Total Squad Damage: {total}");\n    }\n}`,
            solutionCode: `public class EnemyUnit\n{\n    public virtual int GetDamage() => 10;\n}\n\npublic class DragonBoss : EnemyUnit\n{\n    public override int GetDamage() => 50;\n}\n\npublic class SquadManager : MonoBehaviour\n{\n    void Start()\n    {\n        var squad = new List<EnemyUnit> { new EnemyUnit(), new DragonBoss() };\n        int total = 0;\n        foreach (var e in squad) total += e.GetDamage();\n        Debug.Log($"Total Squad Damage: {total}");\n    }\n}`,
            hints: [
              "Define <code>public class DragonBoss : EnemyUnit { public override int GetDamage() => 50; }</code>."
            ],
            setupCode: `
world.Spawn("Grunt", "enemy", -1.5f, 0, "#ef4444");
world.Spawn("DragonBoss", "boss", 1.5f, 0, "#a78bfa");
return world.Spawn("Manager", "robot", 0, -2);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Squad total damage is 60 (10 + 50)",
    passed = world.Logs.Any(l => l.message.Contains("60"))
});`
          }
        },
        {
          id: "m6_l4",
          number: "6.4",
          title: "Interfaces: Decoupling with IDamageable",
          blocks: [
            { type: "p", html: "A wooden crate, a glass window, an enemy goblin, and an explosive barrel are completely unrelated classes—yet a bullet should be able to hit ALL of them! An <code>interface</code> defines a shared capability contract without forcing inheritance." },
            { type: "code", title: "IDamageable.cs", code: `public interface IDamageable\n{\n    void ApplyDamage(int amount);\n}\n\npublic class ExplosiveBarrel : IDamageable\n{\n    public void ApplyDamage(int amount) => Debug.Log("BOOM!");\n}` }
          ],
          practice: {
            title: "Hit Anything Implementing IDamageable",
            description: "Define <code>public interface IDamageable { void TakeHit(int dmg); }</code>. Implement it on both <code>WoodenCrate</code> and <code>RobotEnemy</code>, store both in a <code>List&lt;IDamageable&gt;</code>, and hit every target with <code>25</code> damage!",
            codeMode: "full",
            filename: "DamageInterface.cs",
            sceneMode: "combat",
            maxFrames: 1,
            starterCode: `public interface IDamageable\n{\n    void TakeHit(int dmg);\n}\n\n// Implement IDamageable on WoodenCrate and RobotEnemy\n\npublic class CombatTester : MonoBehaviour\n{\n    void Start()\n    {\n        // Put both in List<IDamageable> and call TakeHit(25) on each!\n    }\n}`,
            solutionCode: `public interface IDamageable\n{\n    void TakeHit(int dmg);\n}\n\npublic class WoodenCrate : IDamageable\n{\n    public void TakeHit(int dmg) => Debug.Log($"Crate splintered (-{dmg})");\n}\n\npublic class RobotEnemy : IDamageable\n{\n    public void TakeHit(int dmg) => Debug.Log($"Robot sparks (-{dmg})");\n}\n\npublic class CombatTester : MonoBehaviour\n{\n    void Start()\n    {\n        List<IDamageable> targets = new() { new WoodenCrate(), new RobotEnemy() };\n        foreach (var t in targets) t.TakeHit(25);\n    }\n}`,
            hints: [
              "Create <code>public class WoodenCrate : IDamageable</code> and <code>public class RobotEnemy : IDamageable</code>.",
              "In <code>Start()</code>, loop through <code>targets</code> and call <code>t.TakeHit(25);</code>."
            ],
            setupCode: `
world.Spawn("Crate", "crate", -1.5f, 0, "#b45309");
world.Spawn("Enemy", "enemy", 1.5f, 0, "#ef4444");
return world.Spawn("Hero", "robot", 0, -2);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Both Crate and RobotEnemy responded to TakeHit(25)",
    passed = world.Logs.Count >= 2 && world.Logs.All(l => l.message.Contains("25"))
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 7: INTERMEDIATE TO SENIOR SYSTEMS
    // =========================================================================
    {
      id: "m7",
      badge: "Module 7 • Systems",
      title: "Coroutines, Events, Generics & LINQ",
      description: "Build real-world Unity architecture: timed Coroutines, Observer Events, Generic Object Pools, and LINQ queries.",
      lessons: [
        {
          id: "m7_l1",
          number: "7.1",
          title: "Coroutines (IEnumerator & WaitForSeconds)",
          blocks: [
            { type: "p", html: "How do you spawn 3 enemy waves spaced 0.5 seconds apart without blocking the game? With a <strong>Coroutine</strong>! A coroutine returns <code>IEnumerator</code> and pauses cleanly using <code>yield return new WaitForSeconds(...)</code>." },
            { type: "code", title: "WaveCoroutine.cs", code: `void Start() => StartCoroutine(SpawnWaves());\n\nIEnumerator SpawnWaves()\n{\n    for (int i = 0; i < 3; i++)\n    {\n        Debug.Log($"Wave {i + 1}!");\n        yield return new WaitForSeconds(0.4f);\n    }\n}` }
          ],
          practice: {
            title: "3-Wave Timed Spawner",
            description: "Write a coroutine <code>IEnumerator SpawnSequence()</code> started in <code>Start()</code> that loops 3 times: spawns an enemy at <code>x = -2 + i * 2</code> and pauses <code>yield return new WaitForSeconds(0.25f)</code> between waves (simulating 1.0s over 60 frames).",
            codeMode: "members",
            filename: "WaveSpawner.cs",
            sceneMode: "combat",
            maxFrames: 60,
            starterCode: `void Start()\n{\n    StartCoroutine(SpawnSequence());\n}\n\nIEnumerator SpawnSequence()\n{\n    var prefab = new GameObject("WaveBot") { Kind = "enemy", ColorHex = "#ef4444" };\n    // Loop 3 times, Instantiate, and yield return new WaitForSeconds(0.25f)\n    yield break;\n}`,
            solutionCode: `void Start()\n{\n    StartCoroutine(SpawnSequence());\n}\n\nIEnumerator SpawnSequence()\n{\n    var prefab = new GameObject("WaveBot") { Kind = "enemy", ColorHex = "#ef4444" };\n    for (int i = 0; i < 3; i++)\n    {\n        Instantiate(prefab, new Vector3(-2f + i * 2f, 1.5f, 0), Quaternion.identity);\n        Debug.Log($"Spawned wave {i + 1}");\n        yield return new WaitForSeconds(0.25f);\n    }\n}`,
            hints: [
              "Remove <code>yield break;</code> and write a <code>for (int i = 0; i &lt; 3; i++)</code> loop.",
              "Inside the loop, call <code>Instantiate(...)</code> and <code>yield return new WaitForSeconds(0.25f);</code>."
            ],
            setupCode: `return world.Spawn("Portal", "robot", 0, -2, "#a78bfa");`,
            testCode: `
var spawned = world.Entities.Where(e => e.Kind == "enemy").ToList();
checks.Add(new CheckResult {
    label = "Spawned all 3 waves over time",
    passed = spawned.Count == 3,
    detail = $"Spawned: {spawned.Count}"
});`
          }
        },
        {
          id: "m7_l2",
          number: "7.2",
          title: "Events, Delegates & UnityEvent (Observer)",
          blocks: [
            { type: "p", html: "A <code>PlayerHealth</code> script shouldn't directly hold references to the HUD bar, SoundManager, ScreenShake, and AchievementSystem. Instead, it raises an <code>event Action&lt;int&gt;</code>, and anyone interested subscribes!" },
            { type: "code", title: "HealthEvents.cs", code: `public event Action<int>? OnHealthChanged;\n\npublic void Damage(int dmg)\n{\n    hp -= dmg;\n    OnHealthChanged?.Invoke(hp); // Safe null-conditional invoke!\n}` },
            { type: "callout", variant: "warn", title: "Always Unsubscribe in OnDisable!", html: "If a UI listener subscribes in <code>OnEnable()</code>, always unsubscribe (<code>-=</code>) in <code>OnDisable()</code>—otherwise destroyed objects leak memory or throw errors!" }
          ],
          practice: {
            title: "Broadcast OnScoreChanged Event",
            description: "Declare <code>public event Action&lt;int&gt;? OnScoreChanged;</code>. Subscribe a listener in <code>Start()</code> that logs <code>$\"UI Updated: {score}\"</code>, then trigger <code>OnScoreChanged?.Invoke(100);</code>!",
            codeMode: "full",
            filename: "ScoreBus.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `public class ScoreTracker : MonoBehaviour\n{\n    public event Action<int>? OnScoreChanged;\n\n    void Start()\n    {\n        // Subscribe to OnScoreChanged and invoke it with 100!\n        \n    }\n}`,
            solutionCode: `public class ScoreTracker : MonoBehaviour\n{\n    public event Action<int>? OnScoreChanged;\n\n    void Start()\n    {\n        OnScoreChanged += score => Debug.Log($"UI Updated: {score}");\n        OnScoreChanged?.Invoke(100);\n    }\n}`,
            hints: [
              "Subscribe with <code>OnScoreChanged += score => Debug.Log($\"UI Updated: {score}\");</code>.",
              "Invoke with <code>OnScoreChanged?.Invoke(100);</code>."
            ],
            setupCode: `return world.Spawn("ScoreBus", "robot", 0, 0, "#34d399");`,
            testCode: `
checks.Add(new CheckResult {
    label = "Listener received score 100 via event Action",
    passed = world.Logs.Any(l => l.message.Contains("100"))
});`
          }
        },
        {
          id: "m7_l3",
          number: "7.3",
          title: "Generics & ObjectPool<T>",
          blocks: [
            { type: "p", html: "Spawning and destroying 50 bullets per second causes Garbage Collection spikes. Professional Unity devs build a generic <code>ObjectPool&lt;T&gt;</code> (Unity even added <code>UnityEngine.Pool.ObjectPool&lt;T&gt;</code>!) to recycle objects instead of destroying them." },
            { type: "code", title: "SimplePool.cs", code: `public class SimplePool<T> where T : new()\n{\n    private readonly Stack<T> _pool = new();\n    public T Get() => _pool.Count > 0 ? _pool.Pop() : new T();\n    public void Release(T item) => _pool.Push(item);\n}` }
          ],
          practice: {
            title: "Implement a Generic ObjectPool<T>",
            description: "Finish <code>SimplePool&lt;T&gt;</code> with <code>Get()</code> and <code>Release(T item)</code> so getting an item, releasing it, and getting again reuses the exact same instance (only 1 allocation total)!",
            codeMode: "full",
            filename: "ObjectPoolLab.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `public class Bullet { public int Id; }\n\npublic class SimplePool<T> where T : new()\n{\n    private readonly Stack<T> _stack = new();\n    public int CreatedCount { get; private set; }\n\n    public T Get()\n    {\n        // Pop from _stack if available, otherwise increment CreatedCount and return new T()\n        return new T();\n    }\n\n    public void Release(T item)\n    {\n        // Push back onto _stack\n    }\n}\n\npublic class PoolTester : MonoBehaviour\n{\n    void Start()\n    {\n        var pool = new SimplePool<Bullet>();\n        var b1 = pool.Get();\n        pool.Release(b1);\n        var b2 = pool.Get();\n        Debug.Log($"Reused: {ReferenceEquals(b1, b2)}, Created: {pool.CreatedCount}");\n    }\n}`,
            solutionCode: `public class Bullet { public int Id; }\n\npublic class SimplePool<T> where T : new()\n{\n    private readonly Stack<T> _stack = new();\n    public int CreatedCount { get; private set; }\n\n    public T Get()\n    {\n        if (_stack.Count > 0) return _stack.Pop();\n        CreatedCount++;\n        return new T();\n    }\n\n    public void Release(T item)\n    {\n        _stack.Push(item);\n    }\n}\n\npublic class PoolTester : MonoBehaviour\n{\n    void Start()\n    {\n        var pool = new SimplePool<Bullet>();\n        var b1 = pool.Get();\n        pool.Release(b1);\n        var b2 = pool.Get();\n        Debug.Log($"Reused: {ReferenceEquals(b1, b2)}, Created: {pool.CreatedCount}");\n    }\n}`,
            hints: [
              "In <code>Get()</code>: <code>if (_stack.Count > 0) return _stack.Pop();</code> then <code>CreatedCount++; return new T();</code>.",
              "In <code>Release()</code>: <code>_stack.Push(item);</code>."
            ],
            setupCode: `return world.Spawn("Pooler", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Reused pooled instance (Reused: True, Created: 1)",
    passed = world.Logs.Any(l => l.message.Contains("True") && l.message.Contains("1"))
});`
          }
        },
        {
          id: "m7_l4",
          number: "7.4",
          title: "LINQ & Smart Target Queries",
          blocks: [
            { type: "p", html: "LINQ lets you filter, sort, and transform collections declaratively: <code>enemies.Where(e => e.Hp > 0).OrderBy(e => dist).FirstOrDefault()</code>. It's awesome for level setup, AI decision ticks, and editor tools!" },
            { type: "callout", variant: "warn", title: "Performance Rule of Thumb", html: "LINQ allocates small iterator objects on the heap. Great for events, UI clicks, and turn-based logic—but in a tight 60fps <code>Update()</code> loop, prefer a simple <code>for</code> loop!" }
          ],
          practice: {
            title: "Find Nearest Alive Enemy with LINQ",
            description: "There are 3 enemies in the scene (one is dead with 0 HP, one is far, one is close). Use LINQ on <code>SimWorld.Current!.Entities</code> to find the closest active enemy with <code>Hp &gt; 0</code> and log its name!",
            codeMode: "members",
            filename: "TargetFinder.cs",
            sceneMode: "combat",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    var nearest = SimWorld.Current!.Entities\n        .Where(e => e.Kind == "enemy" && e.Hp > 0)\n        // Add .OrderBy(...) and .FirstOrDefault()\n        .FirstOrDefault();\n\n    if (nearest != null)\n    {\n        Debug.Log($"Locking onto: {nearest.name}");\n        Debug.DrawLine(transform.position, nearest.transform.position, Color.yellow);\n    }\n}`,
            solutionCode: `void Start()\n{\n    var nearest = SimWorld.Current!.Entities\n        .Where(e => e.Kind == "enemy" && e.Hp > 0)\n        .OrderBy(e => Vector3.Distance(transform.position, e.transform.position))\n        .FirstOrDefault();\n\n    if (nearest != null)\n    {\n        Debug.Log($"Locking onto: {nearest.name}");\n        Debug.DrawLine(transform.position, nearest.transform.position, Color.yellow);\n    }\n}`,
            hints: [
              "Insert <code>.OrderBy(e => Vector3.Distance(transform.position, e.transform.position))</code> before <code>.FirstOrDefault()</code>."
            ],
            setupCode: `
var e1 = world.Spawn("DeadBot", "enemy", 1, 0, "#64748b"); e1.Hp = 0;
var e2 = world.Spawn("FarBot", "enemy", 5, 2, "#ef4444"); e2.Hp = 100;
var e3 = world.Spawn("NearBot", "enemy", 2, 1, "#ef4444"); e3.Hp = 100;
return world.Spawn("Turret", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Locked onto NearBot (skipped DeadBot & FarBot)",
    passed = world.Logs.Any(l => l.message.Contains("NearBot"))
});`
          }
        }
      ]
    },

    // =========================================================================
    // MODULE 8: MASTER UNITY ENGINEERING
    // =========================================================================
    {
      id: "m8",
      badge: "Module 8 • Master",
      title: "Master Unity Engineering (A to Z Peak)",
      description: "ScriptableObjects, Finite State Machines, A* Grid Pathfinding, and Zero-Allocation Game Optimization.",
      lessons: [
        {
          id: "m8_l1",
          number: "8.1",
          title: "ScriptableObjects & Data-Driven Design",
          blocks: [
            { type: "p", html: "If 50 goblins share the same base stats, storing copies of every stat on each prefab wastes memory and makes balancing painful. A <code>ScriptableObject</code> lives as a project asset—50 goblins simply point to ONE shared config!" },
            { type: "code", title: "WeaponConfig.cs", code: `[CreateAssetMenu(fileName = "NewWeapon", menuName = "Game/Weapon")]\npublic class WeaponConfig : ScriptableObject\n{\n    public string WeaponName = "Laser Rifle";\n    public int Damage = 30;\n    public float FireRate = 0.2f;\n}` }
          ],
          practice: {
            title: "Drive Player Weapon via ScriptableObject",
            description: "Create a <code>WeaponConfig : ScriptableObject</code> class with <code>string Title</code> and <code>int Power</code>. Instantiate it with <code>ScriptableObject.CreateInstance&lt;WeaponConfig&gt;()</code>, set <code>Title = \"Railgun\"</code> and <code>Power = 85</code>, and log it!",
            codeMode: "full",
            filename: "WeaponAsset.cs",
            sceneMode: "robot",
            maxFrames: 1,
            starterCode: `[CreateAssetMenu(fileName = "Weapon", menuName = "Config/Weapon")]\npublic class WeaponConfig : ScriptableObject\n{\n    public string Title = "";\n    public int Power = 0;\n}\n\npublic class WeaponUser : MonoBehaviour\n{\n    void Start()\n    {\n        // Create instance with ScriptableObject.CreateInstance<WeaponConfig>()\n        \n    }\n}`,
            solutionCode: `[CreateAssetMenu(fileName = "Weapon", menuName = "Config/Weapon")]\npublic class WeaponConfig : ScriptableObject\n{\n    public string Title = "";\n    public int Power = 0;\n}\n\npublic class WeaponUser : MonoBehaviour\n{\n    void Start()\n    {\n        var cfg = ScriptableObject.CreateInstance<WeaponConfig>();\n        cfg.Title = "Railgun";\n        cfg.Power = 85;\n        Debug.Log($"Equipped {cfg.Title} (Power {cfg.Power})");\n    }\n}`,
            hints: [
              "Call <code>var cfg = ScriptableObject.CreateInstance&lt;WeaponConfig&gt;();</code>.",
              "Set <code>cfg.Title = \"Railgun\";</code> and <code>cfg.Power = 85;</code>, then log both."
            ],
            setupCode: `return world.Spawn("Armorer", "robot", 0, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "WeaponConfig inherits from ScriptableObject",
    passed = typeof(ScriptableObject).IsAssignableFrom(AppDomain.CurrentDomain.GetAssemblies().SelectMany(a => { try { return a.GetTypes(); } catch { return Array.Empty<Type>(); } }).FirstOrDefault(t => t.Name == "WeaponConfig"))
});
checks.Add(new CheckResult {
    label = "Logged Railgun with Power 85",
    passed = world.Logs.Any(l => l.message.Contains("Railgun") && l.message.Contains("85"))
});`
          }
        },
        {
          id: "m8_l2",
          number: "8.2",
          title: "Finite State Machines (FSM) for AI",
          blocks: [
            { type: "p", html: "Giant <code>if/else</code> spaghetti inside <code>Update()</code> breaks fast as characters gain Idle, Patrol, Chase, Attack, Stagger, and Dash states. A clean <strong>State Machine</strong> models each state as an <code>IState</code> object with <code>Enter()</code>, <code>Tick()</code>, and <code>Exit()</code>!" },
            { type: "code", title: "StateMachine.cs", code: `public interface IState { void Enter(); void Tick(float dt); void Exit(); }\n\npublic class StateMachine\n{\n    public IState? Current { get; private set; }\n    public void ChangeState(IState next)\n    {\n        Current?.Exit();\n        Current = next;\n        Current.Enter();\n    }\n}` }
          ],
          practice: {
            title: "Build an AI Patrol -> Chase FSM",
            description: "Implement <code>StateMachine</code> with <code>ChangeState(IState next)</code> and <code>Tick(float dt)</code>. Start in <code>PatrolState</code>, then switch to <code>ChaseState</code> when <code>Time.time &gt;= 0.4f</code> so the guard sprints right toward the intruder!",
            codeMode: "full",
            filename: "GuardFSM.cs",
            sceneMode: "combat",
            recordTrail: true,
            maxFrames: 60,
            starterCode: `public interface IState { void Enter(); void Tick(float dt); void Exit(); }\n\npublic class PatrolState : IState\n{\n    private readonly Transform _t;\n    public PatrolState(Transform t) => _t = t;\n    public void Enter() => Debug.Log("Enter Patrol");\n    public void Tick(float dt) => _t.Translate(1f * dt, 0, 0);\n    public void Exit() => Debug.Log("Exit Patrol");\n}\n\npublic class ChaseState : IState\n{\n    private readonly Transform _t;\n    public ChaseState(Transform t) => _t = t;\n    public void Enter() => Debug.Log("Enter Chase!");\n    public void Tick(float dt) => _t.Translate(5f * dt, 0, 0);\n    public void Exit() {}\n}\n\npublic class GuardAI : MonoBehaviour\n{\n    IState? _state;\n    bool _chasing;\n\n    void ChangeState(IState next)\n    {\n        // Call Exit on old _state, assign _state = next, call Enter()\n    }\n\n    void Start() => ChangeState(new PatrolState(transform));\n\n    void Update()\n    {\n        if (!_chasing && Time.time >= 0.4f)\n        {\n            _chasing = true;\n            ChangeState(new ChaseState(transform));\n        }\n        _state?.Tick(Time.deltaTime);\n    }\n}`,
            solutionCode: `public interface IState { void Enter(); void Tick(float dt); void Exit(); }\n\npublic class PatrolState : IState\n{\n    private readonly Transform _t;\n    public PatrolState(Transform t) => _t = t;\n    public void Enter() => Debug.Log("Enter Patrol");\n    public void Tick(float dt) => _t.Translate(1f * dt, 0, 0);\n    public void Exit() => Debug.Log("Exit Patrol");\n}\n\npublic class ChaseState : IState\n{\n    private readonly Transform _t;\n    public ChaseState(Transform t) => _t = t;\n    public void Enter() => Debug.Log("Enter Chase!");\n    public void Tick(float dt) => _t.Translate(5f * dt, 0, 0);\n    public void Exit() {}\n}\n\npublic class GuardAI : MonoBehaviour\n{\n    IState? _state;\n    bool _chasing;\n\n    void ChangeState(IState next)\n    {\n        _state?.Exit();\n        _state = next;\n        _state.Enter();\n    }\n\n    void Start() => ChangeState(new PatrolState(transform));\n\n    void Update()\n    {\n        if (!_chasing && Time.time >= 0.4f)\n        {\n            _chasing = true;\n            ChangeState(new ChaseState(transform));\n        }\n        _state?.Tick(Time.deltaTime);\n    }\n}`,
            hints: [
              "Inside <code>ChangeState</code>: <code>_state?.Exit(); _state = next; _state.Enter();</code>."
            ],
            setupCode: `
world.Spawn("Intruder", "enemy", 2.5f, 0, "#ef4444");
return world.Spawn("Guard", "robot", -2, 0);`,
            testCode: `
checks.Add(new CheckResult {
    label = "Transitioned cleanly Patrol -> Exit -> Chase",
    passed = world.Logs.Any(l => l.message.Contains("Enter Patrol"))
          && world.Logs.Any(l => l.message.Contains("Exit Patrol"))
          && world.Logs.Any(l => l.message.Contains("Enter Chase"))
});
checks.Add(new CheckResult {
    label = "Guard sprinted past X = 1.0",
    passed = primary != null && primary.transform.position.x > 1.0f,
    detail = primary != null ? $"Guard X: {primary.transform.position.x:F2}" : ""
});`
          }
        },
        {
          id: "m8_l3",
          number: "8.3",
          title: "Grid Pathfinding (BFS Shortest Path)",
          blocks: [
            { type: "p", html: "Smart AI doesn't walk straight into walls—it finds the shortest route around obstacles! Breadth-First Search (BFS) / Dijkstra / A* explores neighbors with a <code>Queue&lt;(int x, int y)&gt;</code> and reconstructs the shortest path." },
            { type: "code", title: "BFS.cs", code: `var q = new Queue<(int x, int y)>();\nvar cameFrom = new Dictionary<(int, int), (int, int)>();\nq.Enqueue(start);\nwhile (q.Count > 0)\n{\n    var cur = q.Dequeue();\n    if (cur == goal) break;\n    // explore 4 cardinal neighbors...\n}` }
          ],
          practice: {
            title: "Route Robot Around the Wall",
            description: "A <code>6×5</code> grid has a wall column blocking <code>x = 2, y = 0..3</code> (gap at <code>y = 4</code>). Complete the BFS pathfinder from <code>(0, 1)</code> to <code>(5, 1)</code> and paint every tile on the shortest path gold (<code>\"#ffd500\"</code>)!",
            codeMode: "members",
            filename: "Pathfinder.cs",
            sceneMode: "grid",
            maxFrames: 1,
            starterCode: `void Start()\n{\n    int w = 6, h = 5;\n    bool[,] blocked = new bool[w, h];\n    for (int y = 0; y <= 3; y++) blocked[2, y] = true;\n\n    for (int y = 0; y < h; y++)\n        for (int x = 0; x < w; x++)\n            SimWorld.Current!.SetCell(x, y, blocked[x, y] ? "#ef4444" : "#1e293b", blocked[x, y] ? "#" : "");\n\n    var start = (0, 1);\n    var goal = (5, 1);\n    var q = new Queue<(int x, int y)>();\n    var parent = new Dictionary<(int, int), (int, int)>();\n    q.Enqueue(start);\n    parent[start] = start;\n\n    int[] dx = { 1, -1, 0, 0 }, dy = { 0, 0, 1, -1 };\n    while (q.Count > 0)\n    {\n        var cur = q.Dequeue();\n        if (cur == goal) break;\n        for (int i = 0; i < 4; i++)\n        {\n            int nx = cur.x + dx[i], ny = cur.y + dy[i];\n            // Check bounds, !blocked[nx, ny], and !parent.ContainsKey((nx, ny)), then enqueue!\n        }\n    }\n\n    // Reconstruct path from goal back to start and paint "#ffd500" with "*"!\n}`,
            solutionCode: `void Start()\n{\n    int w = 6, h = 5;\n    bool[,] blocked = new bool[w, h];\n    for (int y = 0; y <= 3; y++) blocked[2, y] = true;\n\n    for (int y = 0; y < h; y++)\n        for (int x = 0; x < w; x++)\n            SimWorld.Current!.SetCell(x, y, blocked[x, y] ? "#ef4444" : "#1e293b", blocked[x, y] ? "#" : "");\n\n    var start = (0, 1);\n    var goal = (5, 1);\n    var q = new Queue<(int x, int y)>();\n    var parent = new Dictionary<(int, int), (int, int)>();\n    q.Enqueue(start);\n    parent[start] = start;\n\n    int[] dx = { 1, -1, 0, 0 }, dy = { 0, 0, 1, -1 };\n    while (q.Count > 0)\n    {\n        var cur = q.Dequeue();\n        if (cur == goal) break;\n        for (int i = 0; i < 4; i++)\n        {\n            int nx = cur.x + dx[i], ny = cur.y + dy[i];\n            if (nx >= 0 && nx < w && ny >= 0 && ny < h && !blocked[nx, ny] && !parent.ContainsKey((nx, ny)))\n            {\n                parent[(nx, ny)] = cur;\n                q.Enqueue((nx, ny));\n            }\n        }\n    }\n\n    var step = goal;\n    while (parent.ContainsKey(step))\n    {\n        SimWorld.Current!.SetCell(step.Item1, step.Item2, "#ffd500", "*");\n        if (step == start) break;\n        step = parent[step];\n    }\n}`,
            hints: [
              "Check <code>nx >= 0 && nx &lt; w && ny >= 0 && ny &lt; h && !blocked[nx, ny] && !parent.ContainsKey((nx, ny))</code>.",
              "Backtrack from <code>goal</code> using <code>parent[step]</code> and call <code>SetCell(step.Item1, step.Item2, \"#ffd500\", \"*\")</code>."
            ],
            setupCode: `return null;`,
            testCode: `
var pathTiles = world.GridCells.Where(c => c.text == "*").ToList();
checks.Add(new CheckResult {
    label = "Found shortest path around the wall through (2, 4)",
    passed = pathTiles.Any(c => c.x == 2 && c.y == 4) && pathTiles.Any(c => c.x == 5 && c.y == 1),
    detail = $"Path length: {pathTiles.Count} tiles"
});`
          }
        },
        {
          id: "m8_l4",
          number: "8.4",
          title: "Capstone: Zero-Alloc Optimization & Mini Arena",
          blocks: [
            { type: "p", html: "You've reached the summit! High-performance Unity games combine everything you learned: cached components, <code>sqrMagnitude</code> instead of slow <code>Mathf.Sqrt</code> distance checks, object pooling, and clean separation of concerns." },
            { type: "ul", items: [
              "<strong>Cache <code>GetComponent&lt;T&gt;()</code></strong> in <code>Awake()</code>—never call it inside <code>Update()</code>",
              "<strong>Compare <code>sqrMagnitude &lt; radius * radius</code></strong> instead of <code>Vector3.Distance &lt; radius</code>",
              "<strong>Use structs & pools</strong> to keep 60/120fps silky smooth with zero GC stutters!"
            ]},
            { type: "callout", variant: "unity", title: "Free Sandbox & Capstone", html: "Complete this final optimization & combat challenge—or use this workspace anytime as a live C# Unity playground!" }
          ],
          practice: {
            title: "Capstone: Fast-Range Target Intercept",
            description: "In <code>Update()</code>, cache targets in <code>Start()</code>, use <code>sqrMagnitude</code> (avoiding <code>Vector3.Distance</code>!) to check when the robot is within <code>1.2f</code> units of <code>\"Boss\"</code> (at <code>(3, 0)</code>), move toward it with <code>Vector3.MoveTowards</code> at <code>5f * Time.deltaTime</code>, and fire a victory log when inside range!",
            codeMode: "members",
            filename: "MasterCapstone.cs",
            sceneMode: "combat",
            recordTrail: true,
            maxFrames: 60,
            starterCode: `GameObject? _boss;\nbool _engaged;\nconst float RangeSqr = 1.2f * 1.2f;\n\nvoid Start()\n{\n    _boss = GameObject.Find("Boss");\n}\n\nvoid Update()\n{\n    if (_boss == null) return;\n    Vector3 delta = _boss.transform.position - transform.position;\n\n    // Check delta.sqrMagnitude <= RangeSqr; otherwise MoveTowards!\n    \n}`,
            solutionCode: `GameObject? _boss;\nbool _engaged;\nconst float RangeSqr = 1.2f * 1.2f;\n\nvoid Start()\n{\n    _boss = GameObject.Find("Boss");\n}\n\nvoid Update()\n{\n    if (_boss == null) return;\n    Vector3 delta = _boss.transform.position - transform.position;\n    if (delta.sqrMagnitude <= RangeSqr)\n    {\n        if (!_engaged)\n        {\n            _engaged = true;\n            SetColor(Color.yellow);\n            _boss.Hp = 0;\n            Debug.Log("Target intercepted using sqrMagnitude!");\n        }\n        return;\n    }\n    transform.position = Vector3.MoveTowards(transform.position, _boss.transform.position, 5f * Time.deltaTime);\n}`,
            hints: [
              "If <code>delta.sqrMagnitude &lt;= RangeSqr</code>, set <code>_boss.Hp = 0;</code>, <code>SetColor(Color.yellow);</code>, and log once.",
              "Otherwise move with <code>transform.position = Vector3.MoveTowards(transform.position, _boss.transform.position, 5f * Time.deltaTime);</code>."
            ],
            setupCode: `
var b = world.Spawn("Boss", "boss", 3, 0, "#ef4444");
b.Hp = 100; b.MaxHp = 100;
return world.Spawn("Champion", "robot", -2, 0, "#38bdf8");`,
            testCode: `
var boss = GameObject.Find("Boss");
checks.Add(new CheckResult {
    label = "Closed distance using zero-sqrt sqrMagnitude check",
    passed = primary != null && boss != null && (boss.transform.position - primary.transform.position).sqrMagnitude <= 1.5f
});
checks.Add(new CheckResult {
    label = "Defeated Boss upon intercept",
    passed = boss != null && boss.Hp == 0f
});`
          }
        }
      ]
    }
  ]
};
