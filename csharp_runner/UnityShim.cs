using System;
using System.Collections;
using System.Collections.Generic;
using System.Linq;

namespace UnityEngine
{
    using UnityQuest;

    public enum KeyCode
    {
        None, Space, W, A, S, D, UpArrow, DownArrow, LeftArrow, RightArrow,
        E, Q, R, F, LeftShift, Return, Escape, Alpha1, Alpha2, Alpha3
    }

    public enum ForceMode2D { Force, Impulse }
    public enum Space { World, Self }

    [AttributeUsage(AttributeTargets.Field)]
    public sealed class SerializeField : Attribute { }

    [AttributeUsage(AttributeTargets.Field)]
    public sealed class Header : Attribute
    {
        public string header { get; }
        public Header(string header) => this.header = header;
    }

    [AttributeUsage(AttributeTargets.Field)]
    public sealed class Range : Attribute
    {
        public float min { get; }
        public float max { get; }
        public Range(float min, float max) { this.min = min; this.max = max; }
    }

    [AttributeUsage(AttributeTargets.Field)]
    public sealed class Tooltip : Attribute
    {
        public string tooltip { get; }
        public Tooltip(string tooltip) => this.tooltip = tooltip;
    }

    [AttributeUsage(AttributeTargets.Class, AllowMultiple = true)]
    public sealed class RequireComponent : Attribute
    {
        public Type requiredComponent { get; }
        public RequireComponent(Type requiredComponent) => this.requiredComponent = requiredComponent;
    }

    [AttributeUsage(AttributeTargets.Class)]
    public sealed class CreateAssetMenu : Attribute
    {
        public string fileName { get; set; } = "";
        public string menuName { get; set; } = "";
    }

    public struct Color
    {
        public float r, g, b, a;
        public Color(float r, float g, float b, float a = 1f) { this.r = r; this.g = g; this.b = b; this.a = a; }

        public static Color white => new(1, 1, 1, 1);
        public static Color black => new(0, 0, 0, 1);
        public static Color red => new(0.95f, 0.27f, 0.27f, 1);
        public static Color green => new(0.20f, 0.83f, 0.50f, 1);
        public static Color blue => new(0.22f, 0.74f, 0.97f, 1);
        public static Color yellow => new(1f, 0.84f, 0.0f, 1);
        public static Color cyan => new(0.13f, 0.83f, 0.93f, 1);
        public static Color magenta => new(0.92f, 0.28f, 0.60f, 1);
        public static Color gray => new(0.58f, 0.64f, 0.72f, 1);
        public static Color orange => new(0.98f, 0.57f, 0.24f, 1);

        public static Color Lerp(Color a, Color b, float t)
        {
            t = Mathf.Clamp01(t);
            return new Color(a.r + (b.r - a.r) * t, a.g + (b.g - a.g) * t, a.b + (b.b - a.b) * t, a.a + (b.a - a.a) * t);
        }

        public string ToHex()
        {
            int ri = Math.Clamp((int)(r * 255), 0, 255);
            int gi = Math.Clamp((int)(g * 255), 0, 255);
            int bi = Math.Clamp((int)(b * 255), 0, 255);
            return $"#{ri:X2}{gi:X2}{bi:X2}";
        }

        public override string ToString() => $"RGBA({r:F2}, {g:F2}, {b:F2}, {a:F2})";
    }

    public static class Mathf
    {
        public const float PI = MathF.PI;
        public const float Deg2Rad = MathF.PI / 180f;
        public const float Rad2Deg = 180f / MathF.PI;

        public static float Abs(float f) => MathF.Abs(f);
        public static int Abs(int value) => Math.Abs(value);
        public static float Min(float a, float b) => MathF.Min(a, b);
        public static int Min(int a, int b) => Math.Min(a, b);
        public static float Max(float a, float b) => MathF.Max(a, b);
        public static int Max(int a, int b) => Math.Max(a, b);
        public static float Clamp(float value, float min, float max) => Math.Clamp(value, min, max);
        public static int Clamp(int value, int min, int max) => Math.Clamp(value, min, max);
        public static float Clamp01(float value) => Math.Clamp(value, 0f, 1f);
        public static float Lerp(float a, float b, float t) => a + (b - a) * Clamp01(t);
        public static float LerpUnclamped(float a, float b, float t) => a + (b - a) * t;
        public static float MoveTowards(float current, float target, float maxDelta)
        {
            if (MathF.Abs(target - current) <= maxDelta) return target;
            return current + MathF.Sign(target - current) * maxDelta;
        }
        public static float Sin(float f) => MathF.Sin(f);
        public static float Cos(float f) => MathF.Cos(f);
        public static float Tan(float f) => MathF.Tan(f);
        public static float Atan2(float y, float x) => MathF.Atan2(y, x);
        public static float Sqrt(float f) => MathF.Sqrt(f);
        public static float Pow(float f, float p) => MathF.Pow(f, p);
        public static float Floor(float f) => MathF.Floor(f);
        public static float Ceil(float f) => MathF.Ceiling(f);
        public static float Round(float f) => MathF.Round(f);
        public static int FloorToInt(float f) => (int)MathF.Floor(f);
        public static int CeilToInt(float f) => (int)MathF.Ceiling(f);
        public static int RoundToInt(float f) => (int)MathF.Round(f);
        public static float Sign(float f) => f >= 0f ? 1f : -1f;
        public static bool Approximately(float a, float b) => MathF.Abs(b - a) < 1e-5f;
        public static float PingPong(float t, float length)
        {
            t = Repeat(t, length * 2f);
            return length - MathF.Abs(t - length);
        }
        public static float Repeat(float t, float length) => Clamp(t - MathF.Floor(t / length) * length, 0f, length);
    }

    public struct Vector2 : IEquatable<Vector2>
    {
        public float x, y;
        public Vector2(float x, float y) { this.x = x; this.y = y; }

        public static Vector2 zero => new(0, 0);
        public static Vector2 one => new(1, 1);
        public static Vector2 up => new(0, 1);
        public static Vector2 down => new(0, -1);
        public static Vector2 left => new(-1, 0);
        public static Vector2 right => new(1, 0);

        public float magnitude => MathF.Sqrt(x * x + y * y);
        public float sqrMagnitude => x * x + y * y;
        public Vector2 normalized => magnitude > 1e-5f ? this / magnitude : zero;

        public void Normalize()
        {
            float m = magnitude;
            if (m > 1e-5f) { x /= m; y /= m; } else { x = 0; y = 0; }
        }

        public static float Dot(Vector2 lhs, Vector2 rhs) => lhs.x * rhs.x + lhs.y * rhs.y;
        public static float Distance(Vector2 a, Vector2 b) => (a - b).magnitude;
        public static Vector2 Lerp(Vector2 a, Vector2 b, float t)
        {
            t = Mathf.Clamp01(t);
            return new Vector2(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t);
        }
        public static Vector2 MoveTowards(Vector2 current, Vector2 target, float maxDistanceDelta)
        {
            Vector2 diff = target - current;
            float dist = diff.magnitude;
            if (dist <= maxDistanceDelta || dist < 1e-5f) return target;
            return current + diff / dist * maxDistanceDelta;
        }
        public static float Angle(Vector2 from, Vector2 to)
        {
            float denom = MathF.Sqrt(from.sqrMagnitude * to.sqrMagnitude);
            if (denom < 1e-15f) return 0f;
            float dot = Math.Clamp(Dot(from, to) / denom, -1f, 1f);
            return MathF.Acos(dot) * Mathf.Rad2Deg;
        }

        public static Vector2 operator +(Vector2 a, Vector2 b) => new(a.x + b.x, a.y + b.y);
        public static Vector2 operator -(Vector2 a, Vector2 b) => new(a.x - b.x, a.y - b.y);
        public static Vector2 operator -(Vector2 a) => new(-a.x, -a.y);
        public static Vector2 operator *(Vector2 a, float d) => new(a.x * d, a.y * d);
        public static Vector2 operator *(float d, Vector2 a) => new(a.x * d, a.y * d);
        public static Vector2 operator /(Vector2 a, float d) => new(a.x / d, a.y / d);
        public static bool operator ==(Vector2 lhs, Vector2 rhs) => (lhs - rhs).sqrMagnitude < 1e-8f;
        public static bool operator !=(Vector2 lhs, Vector2 rhs) => !(lhs == rhs);

        public static implicit operator Vector3(Vector2 v) => new(v.x, v.y, 0);
        public static implicit operator Vector2(Vector3 v) => new(v.x, v.y);

        public bool Equals(Vector2 other) => this == other;
        public override bool Equals(object? obj) => obj is Vector2 v && Equals(v);
        public override int GetHashCode() => HashCode.Combine(x, y);
        public override string ToString() => $"({x:F2}, {y:F2})";
    }

    public struct Vector3 : IEquatable<Vector3>
    {
        public float x, y, z;
        public Vector3(float x, float y, float z = 0f) { this.x = x; this.y = y; this.z = z; }

        public static Vector3 zero => new(0, 0, 0);
        public static Vector3 one => new(1, 1, 1);
        public static Vector3 up => new(0, 1, 0);
        public static Vector3 down => new(0, -1, 0);
        public static Vector3 left => new(-1, 0, 0);
        public static Vector3 right => new(1, 0, 0);
        public static Vector3 forward => new(0, 0, 1);
        public static Vector3 back => new(0, 0, -1);

        public float magnitude => MathF.Sqrt(x * x + y * y + z * z);
        public float sqrMagnitude => x * x + y * y + z * z;
        public Vector3 normalized => magnitude > 1e-5f ? this / magnitude : zero;

        public void Normalize()
        {
            float m = magnitude;
            if (m > 1e-5f) { x /= m; y /= m; z /= m; } else { x = y = z = 0; }
        }

        public static float Dot(Vector3 lhs, Vector3 rhs) => lhs.x * rhs.x + lhs.y * rhs.y + lhs.z * rhs.z;
        public static Vector3 Cross(Vector3 lhs, Vector3 rhs) => new(
            lhs.y * rhs.z - lhs.z * rhs.y,
            lhs.z * rhs.x - lhs.x * rhs.z,
            lhs.x * rhs.y - lhs.y * rhs.x
        );
        public static float Distance(Vector3 a, Vector3 b) => (a - b).magnitude;
        public static Vector3 Lerp(Vector3 a, Vector3 b, float t)
        {
            t = Mathf.Clamp01(t);
            return new Vector3(a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t, a.z + (b.z - a.z) * t);
        }
        public static Vector3 MoveTowards(Vector3 current, Vector3 target, float maxDistanceDelta)
        {
            Vector3 diff = target - current;
            float dist = diff.magnitude;
            if (dist <= maxDistanceDelta || dist < 1e-5f) return target;
            return current + diff / dist * maxDistanceDelta;
        }

        public static Vector3 operator +(Vector3 a, Vector3 b) => new(a.x + b.x, a.y + b.y, a.z + b.z);
        public static Vector3 operator -(Vector3 a, Vector3 b) => new(a.x - b.x, a.y - b.y, a.z - b.z);
        public static Vector3 operator -(Vector3 a) => new(-a.x, -a.y, -a.z);
        public static Vector3 operator *(Vector3 a, float d) => new(a.x * d, a.y * d, a.z * d);
        public static Vector3 operator *(float d, Vector3 a) => new(a.x * d, a.y * d, a.z * d);
        public static Vector3 operator /(Vector3 a, float d) => new(a.x / d, a.y / d, a.z / d);
        public static bool operator ==(Vector3 lhs, Vector3 rhs) => (lhs - rhs).sqrMagnitude < 1e-8f;
        public static bool operator !=(Vector3 lhs, Vector3 rhs) => !(lhs == rhs);

        public bool Equals(Vector3 other) => this == other;
        public override bool Equals(object? obj) => obj is Vector3 v && Equals(v);
        public override int GetHashCode() => HashCode.Combine(x, y, z);
        public override string ToString() => $"({x:F2}, {y:F2}, {z:F2})";
    }

    public struct Quaternion
    {
        public float x, y, z, w;
        public Quaternion(float x, float y, float z, float w) { this.x = x; this.y = y; this.z = z; this.w = w; }
        public static Quaternion identity => new(0, 0, 0, 1);

        public Vector3 eulerAngles
        {
            get
            {
                float angleZ = MathF.Atan2(2f * (w * z + x * y), 1f - 2f * (y * y + z * z)) * Mathf.Rad2Deg;
                return new Vector3(0, 0, angleZ);
            }
        }

        public static Quaternion Euler(float x, float y, float z)
        {
            float radZ = z * Mathf.Deg2Rad * 0.5f;
            return new Quaternion(0, 0, MathF.Sin(radZ), MathF.Cos(radZ));
        }

        public static Quaternion Euler(Vector3 euler) => Euler(euler.x, euler.y, euler.z);

        public static Quaternion AngleAxis(float angle, Vector3 axis)
        {
            var n = axis.normalized;
            float half = angle * Mathf.Deg2Rad * 0.5f;
            float s = MathF.Sin(half);
            return new Quaternion(n.x * s, n.y * s, n.z * s, MathF.Cos(half));
        }

        public static Vector3 operator *(Quaternion q, Vector3 v)
        {
            float angle = q.eulerAngles.z * Mathf.Deg2Rad;
            float c = MathF.Cos(angle), s = MathF.Sin(angle);
            return new Vector3(v.x * c - v.y * s, v.x * s + v.y * c, v.z);
        }

        public override string ToString() => $"Euler(0, 0, {eulerAngles.z:F1})";
    }

    public static class Time
    {
        public static float deltaTime { get; internal set; } = 1f / 60f;
        public static float fixedDeltaTime { get; internal set; } = 1f / 50f;
        public static float time { get; internal set; } = 0f;
        public static float timeScale { get; set; } = 1f;
        public static int frameCount { get; internal set; } = 0;
    }

    public static class Input
    {
        internal static readonly HashSet<KeyCode> HeldKeys = new();
        internal static readonly HashSet<KeyCode> DownKeys = new();
        public static float HorizontalAxis { get; set; } = 0f;
        public static float VerticalAxis { get; set; } = 0f;
        internal static Vector3 MousePos = Vector3.zero;

        public static bool GetKey(KeyCode key) => HeldKeys.Contains(key);
        public static bool GetKeyDown(KeyCode key) => DownKeys.Contains(key);
        public static float GetAxis(string axisName) => axisName switch
        {
            "Horizontal" => HorizontalAxis,
            "Vertical" => VerticalAxis,
            _ => 0f
        };
        public static float GetAxisRaw(string axisName) => MathF.Sign(GetAxis(axisName)) * (MathF.Abs(GetAxis(axisName)) > 0.01f ? 1f : 0f);
        public static Vector3 mousePosition => MousePos;
    }

    public static class Random
    {
        private static System.Random _rng = new(42);
        public static void InitState(int seed) => _rng = new System.Random(seed);
        public static float value => (float)_rng.NextDouble();
        public static float Range(float minInclusive, float maxInclusive) => minInclusive + (float)_rng.NextDouble() * (maxInclusive - minInclusive);
        public static int Range(int minInclusive, int maxExclusive) => _rng.Next(minInclusive, maxExclusive);
        public static Vector2 insideUnitCircle
        {
            get
            {
                float a = Range(0f, MathF.PI * 2f);
                float r = MathF.Sqrt(value);
                return new Vector2(MathF.Cos(a) * r, MathF.Sin(a) * r);
            }
        }
    }

    public static class Debug
    {
        public static void Log(object? message) => SimWorld.Current?.AddLog("info", message?.ToString() ?? "null");
        public static void LogWarning(object? message) => SimWorld.Current?.AddLog("warn", message?.ToString() ?? "null");
        public static void LogError(object? message) => SimWorld.Current?.AddLog("error", message?.ToString() ?? "null");
        public static void DrawLine(Vector3 start, Vector3 end, Color color = default, float duration = 0f)
        {
            if (color.a == 0f && color.r == 0f && color.g == 0f && color.b == 0f) color = Color.green;
            SimWorld.Current?.AddLine(start.x, start.y, end.x, end.y, color.ToHex(), 2f, false);
        }
        public static void DrawRay(Vector3 start, Vector3 dir, Color color = default)
        {
            if (color.a == 0f && color.r == 0f && color.g == 0f && color.b == 0f) color = Color.yellow;
            SimWorld.Current?.AddLine(start.x, start.y, start.x + dir.x, start.y + dir.y, color.ToHex(), 2.5f, true);
        }
    }

    public class Object
    {
        public string name { get; set; } = "Object";

        public static T Instantiate<T>(T original, Vector3 position, Quaternion rotation) where T : Object
        {
            if (original is GameObject go)
            {
                var clone = SimWorld.Current?.SpawnClone(go, position, rotation);
                return (clone as T)!;
            }
            throw new InvalidOperationException("Instantiate currently supports GameObject prefabs in UnityQuest.");
        }

        public static GameObject Instantiate(GameObject original, Vector3 position, Quaternion rotation)
            => SimWorld.Current!.SpawnClone(original, position, rotation);

        public static void Destroy(Object obj, float t = 0f)
        {
            if (obj is GameObject go) go.SetActive(false);
            else if (obj is Component c) c.gameObject.SetActive(false);
        }
    }

    public class ScriptableObject : Object
    {
        public static T CreateInstance<T>() where T : ScriptableObject, new() => new T();
    }

    public class Component : Object
    {
        public GameObject gameObject { get; internal set; } = null!;
        public Transform transform => gameObject.transform;
        public new string name { get => gameObject.name; set => gameObject.name = value; }
        public string tag { get => gameObject.tag; set => gameObject.tag = value; }

        public T? GetComponent<T>() where T : Component => gameObject.GetComponent<T>();
        public T AddComponent<T>() where T : Component, new() => gameObject.AddComponent<T>();
        public bool CompareTag(string tagName) => gameObject.CompareTag(tagName);
    }

    public class Transform : Component
    {
        private Vector3 _position;
        private Vector3 _localScale = Vector3.one;
        private float _angleZ;

        public Vector3 position
        {
            get => _position;
            set
            {
                if (SimWorld.Current?.RecordTrail == true && Vector3.Distance(_position, value) > 0.001f)
                {
                    SimWorld.Current.AddLine(_position.x, _position.y, value.x, value.y, gameObject.ColorHex, 3f, false);
                }
                _position = value;
                SimWorld.Current?.MarkDirty();
            }
        }

        public Vector3 localPosition { get => _position; set => position = value; }
        public Vector3 localScale { get => _localScale; set { _localScale = value; SimWorld.Current?.MarkDirty(); } }
        public Quaternion rotation
        {
            get => Quaternion.Euler(0, 0, _angleZ);
            set { _angleZ = value.eulerAngles.z; SimWorld.Current?.MarkDirty(); }
        }
        public Vector3 eulerAngles
        {
            get => new(0, 0, _angleZ);
            set { _angleZ = value.z; SimWorld.Current?.MarkDirty(); }
        }

        public Vector3 right
        {
            get
            {
                float rad = _angleZ * Mathf.Deg2Rad;
                return new Vector3(MathF.Cos(rad), MathF.Sin(rad), 0);
            }
        }
        public Vector3 up
        {
            get
            {
                float rad = (_angleZ + 90f) * Mathf.Deg2Rad;
                return new Vector3(MathF.Cos(rad), MathF.Sin(rad), 0);
            }
        }

        public void Translate(Vector3 translation, Space relativeTo = Space.Self)
        {
            if (relativeTo == Space.Self)
            {
                float rad = _angleZ * Mathf.Deg2Rad;
                float c = MathF.Cos(rad), s = MathF.Sin(rad);
                var worldDelta = new Vector3(translation.x * c - translation.y * s, translation.x * s + translation.y * c, translation.z);
                position += worldDelta;
            }
            else
            {
                position += translation;
            }
        }

        public void Translate(float x, float y, float z = 0f, Space relativeTo = Space.Self)
            => Translate(new Vector3(x, y, z), relativeTo);

        public void Rotate(float xAngle, float yAngle, float zAngle)
        {
            _angleZ = (_angleZ + zAngle) % 360f;
            SimWorld.Current?.MarkDirty();
        }

        public void Rotate(Vector3 eulers) => Rotate(eulers.x, eulers.y, eulers.z);
    }

    public class Collider2D : Component
    {
        public bool isTrigger { get; set; }
        public float radius { get; set; } = 0.5f;
        public Vector2 size { get; set; } = Vector2.one;
    }

    public class Collision2D
    {
        public GameObject gameObject { get; internal set; } = null!;
        public Collider2D collider { get; internal set; } = null!;
        public Transform transform => gameObject.transform;
    }

    public struct RaycastHit2D
    {
        public Collider2D? collider { get; internal set; }
        public Vector2 point { get; internal set; }
        public Vector2 normal { get; internal set; }
        public float distance { get; internal set; }
        public Transform? transform => collider?.transform;
        public static implicit operator bool(RaycastHit2D hit) => hit.collider != null;
    }

    public static class Physics2D
    {
        public static RaycastHit2D Raycast(Vector2 origin, Vector2 direction, float distance = float.PositiveInfinity, string? ignoreTag = null)
        {
            var world = SimWorld.Current;
            if (world == null) return default;
            var dir = direction.normalized;
            if (dir.sqrMagnitude < 1e-6f) return default;

            float bestDist = distance;
            Collider2D? bestCol = null;
            Vector2 bestPoint = origin + dir * MathF.Min(distance, 12f);
            Vector2 bestNormal = -dir;

            foreach (var go in world.Entities)
            {
                if (!go.activeSelf) continue;
                if (ignoreTag != null && go.CompareTag(ignoreTag)) continue;
                var col = go.GetComponent<Collider2D>();
                if (col == null) continue;

                // Ray-circle intersection
                Vector2 center = new(go.transform.position.x, go.transform.position.y);
                float r = col.radius;
                Vector2 oc = origin - center;
                float b = Vector2.Dot(oc, dir);
                float c = Vector2.Dot(oc, oc) - r * r;
                float disc = b * b - c;
                if (disc < 0) continue;
                float t = -b - MathF.Sqrt(disc);
                if (t > 0.01f && t < bestDist)
                {
                    bestDist = t;
                    bestCol = col;
                    bestPoint = origin + dir * t;
                    bestNormal = (bestPoint - center).normalized;
                }
            }

            world.AddLine(origin.x, origin.y, bestPoint.x, bestPoint.y, bestCol != null ? "#ef4444" : "#38bdf8", 2f, true);

            if (bestCol == null) return default;
            return new RaycastHit2D
            {
                collider = bestCol,
                point = bestPoint,
                normal = bestNormal,
                distance = bestDist
            };
        }
    }

    public class Rigidbody2D : Component
    {
        public Vector2 velocity { get; set; }
        public Vector2 linearVelocity { get => velocity; set => velocity = value; }
        public float gravityScale { get; set; } = 0f;
        public float mass { get; set; } = 1f;
        public float drag { get; set; } = 0f;

        public void AddForce(Vector2 force, ForceMode2D mode = ForceMode2D.Force)
        {
            if (mode == ForceMode2D.Impulse)
                velocity += force / MathF.Max(mass, 0.01f);
            else
                velocity += (force / MathF.Max(mass, 0.01f)) * Time.fixedDeltaTime;
        }

        public void MovePosition(Vector2 position)
        {
            transform.position = new Vector3(position.x, position.y, transform.position.z);
        }

        internal void Step(float dt)
        {
            if (gravityScale != 0f)
                velocity += new Vector2(0, -9.81f * gravityScale * dt);
            if (drag > 0f)
                velocity *= MathF.Max(0f, 1f - drag * dt);
            if (velocity.sqrMagnitude > 1e-6f)
                transform.position += new Vector3(velocity.x * dt, velocity.y * dt, 0);
        }
    }

    public sealed class WaitForSeconds
    {
        public float Seconds { get; }
        public WaitForSeconds(float seconds) => Seconds = seconds;
    }

    public class Coroutine { }

    public class MonoBehaviour : Component
    {
        private readonly List<(IEnumerator routine, float waitRemaining)> _coroutines = new();

        public Coroutine StartCoroutine(IEnumerator routine)
        {
            _coroutines.Add((routine, 0f));
            return new Coroutine();
        }

        public void StopAllCoroutines() => _coroutines.Clear();

        internal void TickCoroutines(float dt)
        {
            for (int i = _coroutines.Count - 1; i >= 0; i--)
            {
                var (routine, wait) = _coroutines[i];
                if (wait > 0f)
                {
                    wait -= dt;
                    if (wait > 0f) { _coroutines[i] = (routine, wait); continue; }
                }

                if (!routine.MoveNext())
                {
                    _coroutines.RemoveAt(i);
                }
                else
                {
                    float nextWait = routine.Current is WaitForSeconds w ? w.Seconds : 0f;
                    _coroutines[i] = (routine, nextWait);
                }
            }
        }

        // Beginner-friendly robot/turtle helpers so early GDQuest-style lessons are ultra intuitive!
        protected void Move(float distance)
        {
            transform.Translate(distance, 0, 0, Space.Self);
        }

        protected void Turn(float degrees)
        {
            transform.Rotate(0, 0, -degrees);
        }

        protected void TurnLeft(float degrees) => transform.Rotate(0, 0, degrees);
        protected void TurnRight(float degrees) => transform.Rotate(0, 0, -degrees);

        protected void Jump(float height = 2f)
        {
            transform.Translate(0, height, 0, Space.World);
        }

        protected void SetColor(Color color)
        {
            gameObject.ColorHex = color.ToHex();
            SimWorld.Current?.MarkDirty();
        }

        protected void DrawLine(Vector2 from, Vector2 to, Color? color = null)
        {
            SimWorld.Current?.AddLine(from.x, from.y, to.x, to.y, (color ?? Color.yellow).ToHex(), 3f, false);
        }
    }

    public class GameObject : Object
    {
        public Transform transform { get; }
        public string tag { get; set; } = "Untagged";
        public bool activeSelf { get; private set; } = true;
        public string Kind { get; set; } = "robot";
        public string ColorHex { get; set; } = "#38bdf8";
        public float Hp { get; set; } = 100f;
        public float MaxHp { get; set; } = 100f;
        public string? Label { get; set; }

        internal readonly List<Component> Components = new();

        public GameObject(string name = "GameObject")
        {
            this.name = name;
            transform = new Transform { gameObject = this, name = name };
            Components.Add(transform);
        }

        public void SetActive(bool value) { activeSelf = value; SimWorld.Current?.MarkDirty(); }
        public bool CompareTag(string t) => string.Equals(tag, t, StringComparison.Ordinal);

        public T AddComponent<T>() where T : Component, new()
        {
            var c = new T { gameObject = this };
            Components.Add(c);
            return c;
        }

        public Component AddComponent(Type t)
        {
            var c = (Component)Activator.CreateInstance(t)!;
            c.gameObject = this;
            Components.Add(c);
            return c;
        }

        public T? GetComponent<T>() where T : Component => Components.OfType<T>().FirstOrDefault();

        public static GameObject? Find(string name)
            => SimWorld.Current?.Entities.FirstOrDefault(e => e.activeSelf && e.name == name);

        public static GameObject? FindWithTag(string tag)
            => SimWorld.Current?.Entities.FirstOrDefault(e => e.activeSelf && e.CompareTag(tag));
    }

    namespace Events
    {
        public class UnityEvent
        {
            private readonly List<Action> _listeners = new();
            public void AddListener(Action call) => _listeners.Add(call);
            public void RemoveListener(Action call) => _listeners.Remove(call);
            public void RemoveAllListeners() => _listeners.Clear();
            public void Invoke()
            {
                foreach (var call in _listeners.ToArray()) call();
            }
        }

        public class UnityEvent<T>
        {
            private readonly List<Action<T>> _listeners = new();
            public void AddListener(Action<T> call) => _listeners.Add(call);
            public void RemoveListener(Action<T> call) => _listeners.Remove(call);
            public void RemoveAllListeners() => _listeners.Clear();
            public void Invoke(T arg)
            {
                foreach (var call in _listeners.ToArray()) call(arg);
            }
        }
    }
}

namespace UnityQuest
{
    using UnityEngine;

    public sealed class SimLog
    {
        public string level { get; set; } = "info";
        public string message { get; set; } = "";
        public int frame { get; set; }
    }

    public sealed class SimLine
    {
        public float x1 { get; set; }
        public float y1 { get; set; }
        public float x2 { get; set; }
        public float y2 { get; set; }
        public string color { get; set; } = "#ffd500";
        public float width { get; set; } = 2f;
        public bool arrow { get; set; }
    }

    public sealed class SimEntitySnapshot
    {
        public string name { get; set; } = "";
        public string kind { get; set; } = "robot";
        public float x { get; set; }
        public float y { get; set; }
        public float angle { get; set; }
        public float scaleX { get; set; } = 1f;
        public float scaleY { get; set; } = 1f;
        public string color { get; set; } = "#38bdf8";
        public float hp { get; set; }
        public float maxHp { get; set; }
        public bool active { get; set; } = true;
        public string? label { get; set; }
    }

    public sealed class SimGridCell
    {
        public int x { get; set; }
        public int y { get; set; }
        public string color { get; set; } = "#334155";
        public string? text { get; set; }
    }

    public sealed class SimFrame
    {
        public int frame { get; set; }
        public float time { get; set; }
        public List<SimEntitySnapshot> entities { get; set; } = new();
        public List<SimLine> lines { get; set; } = new();
        public List<SimGridCell> grid { get; set; } = new();
        public Dictionary<string, string> hud { get; set; } = new();
    }

    public sealed class CheckResult
    {
        public string label { get; set; } = "";
        public bool passed { get; set; }
        public string? detail { get; set; }
    }

    public sealed class SimWorld
    {
        public static SimWorld? Current { get; internal set; }

        public List<GameObject> Entities { get; } = new();
        public List<SimLog> Logs { get; } = new();
        public List<SimFrame> Frames { get; } = new();
        public List<SimLine> PersistentLines { get; } = new();
        public List<SimGridCell> GridCells { get; } = new();
        public Dictionary<string, string> Hud { get; } = new();
        public bool RecordTrail { get; set; } = false;
        public int MaxFrames { get; set; } = 1;
        public float StepDt { get; set; } = 1f / 60f;
        public string SceneMode { get; set; } = "robot";

        public Action<int, float>? OnStepInput { get; set; }

        private readonly List<SimLine> _frameLines = new();
        private bool _dirty = true;

        public GameObject Spawn(string name, string kind = "robot", float x = 0, float y = 0, string color = "#38bdf8", string tag = "Untagged")
        {
            var go = new GameObject(name) { Kind = kind, ColorHex = color, tag = tag };
            bool prevTrail = RecordTrail;
            RecordTrail = false;
            go.transform.position = new Vector3(x, y, 0);
            RecordTrail = prevTrail;
            Entities.Add(go);
            MarkDirty();
            return go;
        }

        public GameObject SpawnClone(GameObject prefab, Vector3 pos, Quaternion rot)
        {
            var clone = new GameObject(prefab.name + " (Clone)")
            {
                Kind = prefab.Kind,
                ColorHex = prefab.ColorHex,
                tag = prefab.tag,
                Hp = prefab.Hp,
                MaxHp = prefab.MaxHp,
                Label = prefab.Label
            };
            clone.transform.position = pos;
            clone.transform.rotation = rot;
            Entities.Add(clone);
            MarkDirty();
            return clone;
        }

        public void SetGrid(int width, int height, Func<int, int, (string color, string? text)> mapper)
        {
            GridCells.Clear();
            for (int y = 0; y < height; y++)
            {
                for (int x = 0; x < width; x++)
                {
                    var (c, t) = mapper(x, y);
                    GridCells.Add(new SimGridCell { x = x, y = y, color = c, text = t });
                }
            }
        }

        public void SetCell(int x, int y, string color, string? text = null)
        {
            var existing = GridCells.FirstOrDefault(c => c.x == x && c.y == y);
            if (existing != null) { existing.color = color; existing.text = text; }
            else GridCells.Add(new SimGridCell { x = x, y = y, color = color, text = text });
        }

        public void AddLog(string level, string msg)
        {
            if (Logs.Count < 200)
                Logs.Add(new SimLog { level = level, message = msg, frame = Time.frameCount });
        }

        public void AddLine(float x1, float y1, float x2, float y2, string color, float width, bool arrow)
        {
            if (RecordTrail)
                PersistentLines.Add(new SimLine { x1 = x1, y1 = y1, x2 = x2, y2 = y2, color = color, width = width, arrow = arrow });
            else
                _frameLines.Add(new SimLine { x1 = x1, y1 = y1, x2 = x2, y2 = y2, color = color, width = width, arrow = arrow });
            MarkDirty();
        }

        public void MarkDirty() => _dirty = true;

        public void CaptureFrame(int frameIdx, float time)
        {
            if (!_dirty && Frames.Count > 0 && _frameLines.Count == 0 && frameIdx != MaxFrames)
                return;

            var snap = new SimFrame
            {
                frame = frameIdx,
                time = time,
                hud = new Dictionary<string, string>(Hud),
                grid = GridCells.Select(g => new SimGridCell { x = g.x, y = g.y, color = g.color, text = g.text }).ToList(),
                lines = PersistentLines.Concat(_frameLines).ToList(),
                entities = Entities.Select(e => new SimEntitySnapshot
                {
                    name = e.name,
                    kind = e.Kind,
                    x = e.transform.position.x,
                    y = e.transform.position.y,
                    angle = e.transform.eulerAngles.z,
                    scaleX = e.transform.localScale.x,
                    scaleY = e.transform.localScale.y,
                    color = e.ColorHex,
                    hp = e.Hp,
                    maxHp = e.MaxHp,
                    active = e.activeSelf,
                    label = e.Label
                }).ToList()
            };
            Frames.Add(snap);
            _frameLines.Clear();
            _dirty = false;
        }
    }
}
