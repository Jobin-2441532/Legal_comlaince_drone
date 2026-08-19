# Legal Compliance Delivery Drone

A First-Order Logic (FOL) reasoning agent built entirely in Vanilla JavaScript that navigates an 8x8 grid while proving compliance with legal and safety flight restrictions.

## How to Run

**Open `index.html` in any browser — no install required.** 

This project consists of a single self-contained file with no dependencies, build steps, or network requests. Simply double-click the file to run the simulation.

## Knowledge Base Rules

The drone's behavior is entirely driven by the following deductive rules rather than hardcoded conditionals:

```text
Hospital(?x) ⟹ SensitiveZone(?x)
School(?x) ⟹ SensitiveZone(?x)
Military(?x) ⟹ NoFlyZone(?x)
Airport(?x) ⟹ NoFlyZone(?x)
SensitiveZone(?x) ⟹ Restricted(?x)
NoFlyZone(?x) ⟹ Restricted(?x)
Adjacent(?x,?y) ∧ NoFlyZone(?y) ⟹ BufferZone(?x)
BufferZone(?x) ⟹ Restricted(?x)
PrivateProperty(?x) ⟹ Restricted(?x)
Restricted(?x) ∧ Permit(?d,?x) ⟹ Authorized(?d,?x)
Hospital(?x) ∧ EmergencyDelivery(?d) ∧ Certified(?d) ⟹ Authorized(?d,?x)
¬Restricted(?x) ⟹ FlyOver(?d,?x)
Authorized(?d,?x) ⟹ FlyOver(?d,?x)
Restricted(?x) ∧ ¬Authorized(?d,?x) ⟹ ¬FlyOver(?d,?x)
```

## Architecture

The AI engine is a genuine First-Order Logic theorem prover implementing the following concepts:

- **Unification**: Matches predicates and terms. Handles variables (e.g., `?x`), constants (e.g., `Z53`), and includes an occurs check to prevent infinite substitution loops.
- **Forward Chaining (Bottom-Up)**: Used during the initial "BOOTSTRAP" phase to compute the deductive closure of the Knowledge Base. It finds all zones that are `Restricted` or `BufferZone` by recursively applying rules to base facts.
- **Backward Chaining (Top-Down)**: Used by the drone agent on every step. Before entering a zone, the drone attempts to prove `FlyOver(d1, Zxx)` recursively. If it fails, it explicitly attempts to prove `¬FlyOver(d1, Zxx)` to construct a denial explanation.
- **Negation as Failure (Closed-World Assumption)**: Negative literals (like `¬Authorized`) are resolved by attempting to prove the positive literal (`Authorized`). If the positive proof fails, the negative literal is assumed to be true.

## Demo Cases

The default mission from `Z73` to `Z03` is designed to encounter three specific scenarios.

### 1. Clear Pass
The drone queries a standard zone and is granted access via the `¬Restricted` rule.
```text
└─ ✓ FlyOver(d1,Z64) [¬Restricted(?x_1) ⟹ FlyOver(?d_1,?x_1)]
   └─ ✓ ¬Restricted(Z64) [NAF]
      └─ ✗ Restricted(Z64)
```

### 2. Denial & Reroute (Derived Buffer Zone)
The drone attempts to fly into `Z54`. While `Z54` isn't explicitly listed as a No Fly Zone, it is adjacent to the Airport at `Z53`, making it a `BufferZone` and thus `Restricted`. The drone's proof fails, it derives the denial reason, and reroutes.
```text
└─ ✓ ¬FlyOver(d1,Z54) [Restricted(?x_1) ∧ ¬Authorized(?d_1,?x_1) ⟹ ¬FlyOver(?d_1,?x_1)]
   ├─ ✓ Restricted(Z54) [Fact]
   └─ ✓ ¬Authorized(d1,Z54) [NAF]
      └─ ✗ Authorized(d1,Z54)
```

### 3. Permitted Entry into a Restricted Zone
The drone hits a `Military` zone and reroutes through `Z34` (Private Property). Although `Z34` is restricted, the drone possesses a specific `Permit(d1, Z34)`, allowing the `Authorized` rule to fire and grant access.
```text
└─ ✓ FlyOver(d1,Z34) [Authorized(?d_2,?x_2) ⟹ FlyOver(?d_2,?x_2)]
   └─ ✓ Authorized(d1,Z34) [Restricted(?x_3) ∧ Permit(?d_3,?x_3) ⟹ Authorized(?d_3,?x_3)]
      ├─ ✓ Restricted(Z34) [Fact]
      └─ ✓ Permit(d1,Z34) [Fact]
```

## Controls

| Key / Button | Action |
|-------------|--------|
| **Start Button** | Proceeds past the promotional hero overlay to the simulation dashboard. |
| **Play / Pause** | Automatically steps the simulation forward. Keyboard shortcut: `Space` |
| **Step** | Advances the simulation exactly one tick. Keyboard shortcut: `S` |
| **Restart** | Resets the simulation state. Keyboard shortcut: `R` |
| **Speed Select** | Adjusts the animation speed (0.5x, 1x, 2x). |
| **Export Log** | Downloads the full reasoning trace as a `.txt` file. |

---

![demo](screenshots/demo.png)
