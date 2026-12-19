# adversaries.json: mock data for the Adversary pulse

18 adversaries: 10 nation-state, 6 eCrime, 2 hacktivist. Confidence: 5 high, 11 moderate, 2 low.

**What's real and what isn't**
- Real, from MITRE ATT&CK: group IDs (`G…`), names, aliases, and technique IDs and names (`T…`). Each `newTTPs` entry is a technique MITRE already links to that group.
- Invented: activity numbers, confidence, dates, sectors, `changeSummary`, `brief`, and every entry with `"isInvented": true` (the two hacktivists and cluster 114, which have no MITRE ID). MITRE tracks very few hacktivist groups.
- `firstSeen` dates for real groups are rough. Treat them as demo values.

## Fields

| Field | Type | Notes |
|---|---|---|
| `id` | `String?` | MITRE group ID. `null` for invented clusters. |
| `clusterId` | `String?` | Only on invented entries. Use `id ?? clusterId` as the stable identity. |
| `name`, `aliases` | `String`, `[String]` | Aliases come from MITRE (up to 6). |
| `category` | `"nation" \| "ecrime" \| "hacktivist"` | |
| `nexus`, `motivation` | `String` | |
| `sectors`, `regions` | `[String]` | |
| `confidence` | `"low" \| "moderate" \| "high"` | Attribution confidence, in analysts' own words ("we assess with high confidence"). Show it as a word, not a symbol. |
| `firstSeen`, `lastSeen` | `"yyyy-MM-dd"` | Decode with a `DateFormatter`, or keep them as strings at first. |
| `weeklyActivity` | `[Int]` × 12 | Relative index, oldest first. The last value is this week. Not victim counts. |
| `newTargets` | `[String]` | Sectors new this period. |
| `newTTPs` | `[{id, name}]` | Techniques new this period. |
| `changeSummary` | `String` | The one-line "what changed" for the row. |
| `brief` | `String` | The 3–4 sentence brief for the dossier. |
| `isInvented` | `Bool` | Show a "Demo data" tag when true. |
| `expectedLabel` | `String` | **Answer key only.** Compute the label in Swift and compare it in a test. Don't decode it into the model. |

## Label rules (compute these in Swift)

`asOf` is 2026-12-14. Use that fixed date as "now" so the labels never drift. Baseline is the average of the 8 weeks before this week. Check the rules in order and stop at the first match:

1. **new**: `firstSeen` is within 30 days of `asOf`
2. **resurfaced**: this week > 0 and all 8 baseline weeks are 0
3. **escalating**: this week ≥ 1.5 × baseline
4. **shifted**: `newTargets` or `newTTPs` is not empty
5. **quiet**: this week ≤ 0.5 × baseline
6. **steady**: anything else

Expected spread: 5 escalating, 4 shifted, 3 steady, 2 quiet, 2 resurfaced, 2 new.

## A model to start from

```swift
enum Category: String, Codable { case nation, ecrime, hacktivist }
enum Change { case new, resurfaced, escalating, shifted, quiet, steady }
enum Confidence: String, Codable { case low, moderate, high }

struct Technique: Codable, Hashable { let id: String; let name: String }

struct Adversary: Codable, Identifiable {
    let id: String?          // MITRE ID; see `key` below
    let clusterId: String?
    let name: String
    let aliases: [String]
    let category: Category
    let nexus: String
    let motivation: String
    let sectors: [String]
    let regions: [String]
    let confidence: Confidence
    let firstSeen: String
    let lastSeen: String
    let weeklyActivity: [Int]
    let newTargets: [String]
    let newTTPs: [Technique]
    let changeSummary: String
    let brief: String
    let isInvented: Bool

    var key: String { id ?? clusterId ?? name }
    // var change: Change { ... }  ← your mission 1 exercise
}

struct Feed: Codable { let asOf: String; let adversaries: [Adversary] }
```

Watch out: `String?` does satisfy `Identifiable`, but the three invented entries would all share the id `nil`, and SwiftUI lists misbehave with duplicate ids. Either rename the JSON field with `CodingKeys` (e.g. `mitreId`) and make `id` the computed `key`, or use `List(adversaries, id: \.key)`. Working out which is part of the exercise.
