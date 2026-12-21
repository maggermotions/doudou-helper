import Foundation
import SwiftUI
import UIKit

// MARK: - 做法: step-by-step photo guides
//
// One guide = a name, trigger words and steps. Each step has a Chinese line (what Mom reads and hears), an English line
// (the editor only), and up to 3 photos. Each photo can carry one pulsing arrow, stored as a position and an angle so it
// stays editable and animates in the reading view. Everything stays on this iPhone; a guide travels to another phone only
// as a .doudouguide file the family sends themselves (AirDrop, Messages, Mail).

/// Where the arrow's tip sits on its photo (0 to 1 across and down the picture) and which way it points (radians; 0 points right).
struct GuideArrow: Codable, Equatable {
    var x: Double
    var y: Double
    var angle: Double

    /// Up and to the right, like the mockups: the tip sits where she should look.
    static let defaultAngle = -Double.pi / 4

    init(x: Double, y: Double, angle: Double = GuideArrow.defaultAngle) {
        self.x = x
        self.y = y
        self.angle = angle
    }

    /// Kept inside the photo, whatever was tapped or dragged.
    func clamped() -> GuideArrow {
        GuideArrow(x: min(1, max(0, x.isFinite ? x : 0.5)), y: min(1, max(0, y.isFinite ? y : 0.5)), angle: angle.isFinite ? angle : GuideArrow.defaultAngle)
    }
}

struct GuidePhoto: Codable, Identifiable, Equatable {
    var id = UUID()
    var file: String                  // a JPEG in GuidePhotos.folder
    var arrow: GuideArrow?
}

struct GuideStep: Codable, Identifiable, Equatable {
    var id = UUID()
    var zh = ""                       // simplified Chinese: what Mom sees and hears
    var en = ""                       // shown in the editor only
    var source: String?               // typed-en, typed-zh or translated
    var original: String?             // exactly what was typed, before any translation
    var photos: [GuidePhoto] = []     // 0 to 3
    var hidden = false                // hidden steps are not shown, read or counted
    var opensSettings: Bool?          // shows an "Open Settings" button on this step (the Wi-Fi guide's last step)

    static let maxPhotos = 3

    /// What a row in the editor shows first: the Chinese, or the English while there is no Chinese yet.
    var headline: String {
        let chinese = zh.trimmingCharacters(in: .whitespacesAndNewlines)
        return chinese.isEmpty ? en.trimmingCharacters(in: .whitespacesAndNewlines) : chinese
    }
}

struct Guide: Codable, Identifiable, Equatable {
    var id = UUID()
    var name = ""                     // as typed when it was made, often English ("Washer")
    var keywords: [String] = []       // trigger words: saying one opens this guide
    var steps: [GuideStep] = []
    var updated = Date()
    var isNew = false                 // arrived from another phone and not opened yet: the 新 tag

    /// The steps Mom sees, in order. The step count everywhere is this count.
    var visibleSteps: [GuideStep] { steps.filter { !$0.hidden } }

    /// The Chinese title on the list and the reading view: the name if it has Chinese in it, otherwise the first Chinese trigger word.
    var title: String {
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if trimmed.hasChinese { return trimmed.simplified }
        if let word = keywords.first(where: { $0.hasChinese }) { return word.simplified }
        return trimmed.isEmpty ? "做法" : trimmed
    }

    /// The first photo of the first visible step, for the list row.
    var cover: GuidePhoto? { visibleSteps.lazy.compactMap { $0.photos.first }.first ?? steps.lazy.compactMap { $0.photos.first }.first }

    var photoCount: Int { steps.reduce(0) { $0 + $1.photos.count } }

    /// Every photo file this guide uses.
    var files: Set<String> { Set(steps.flatMap { $0.photos.map(\.file) }) }

    /// Trigger words as she might say them: the words, and the name too.
    var triggers: [String] {
        var all = keywords.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty }
        let trimmed = name.trimmingCharacters(in: .whitespacesAndNewlines)
        if !trimmed.isEmpty && !all.contains(trimmed) { all.append(trimmed) }
        return all
    }
}

extension String {
    var hasChinese: Bool { unicodeScalars.contains { (0x4E00...0x9FFF).contains($0.value) } }
}

/// Moves the steps the way List's onMove does, without SwiftUI, so the rule can be checked on its own.
func movedSteps(_ steps: [GuideStep], from source: IndexSet, to destination: Int) -> [GuideStep] {
    var out = steps
    let moving = source.sorted().map { steps[$0] }
    for index in source.sorted(by: >) { out.remove(at: index) }
    let before = source.filter { $0 < destination }.count
    out.insert(contentsOf: moving, at: max(0, min(out.count, destination - before)))
    return out
}

// MARK: - The guides on this iPhone

/// Which 做法 screen is open over the home screen.
enum GuideRoute: Identifiable, Equatable {
    case list
    case guide(UUID)

    var id: String {
        switch self {
        case .list: return "list"
        case .guide(let id): return id.uuidString
        }
    }
}

/// A guide that arrived as a file and waits for a yes, or a file that could not be opened.
enum IncomingGuide: Identifiable {
    case ready(Guide, photos: [String: Data])
    case refused

    var id: String {
        switch self {
        case .ready(let guide, _): return guide.id.uuidString
        case .refused: return "refused"
        }
    }
}

/// All the guides, saved as one JSON file next to their photos, on this iPhone only.
@MainActor
final class GuideStore: ObservableObject {
    static let shared = GuideStore()

    @Published private(set) var guides: [Guide] = []
    @Published var route: GuideRoute?             // the 做法 screens, over everything
    @Published var incoming: IncomingGuide?       // a guide sent from another phone, before it is added

    private let file: URL

    init(folder: URL = GuidePhotos.home) {
        file = folder.appendingPathComponent("guides.json")
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        if let data = try? Data(contentsOf: file), let saved = try? JSONDecoder().decode([Guide].self, from: data) {
            guides = saved
        }
        if let wifi = WifiGuide.makeIfNeeded() {          // 连 Wi-Fi, the first guide: an ordinary guide she can edit
            guides.append(wifi)
            write()
        }
        GuidePhotos.removeUnused(keeping: Set(guides.flatMap(\.files)))
    }

    /// Newest first, the way she left them.
    var sorted: [Guide] { guides.sorted { $0.updated > $1.updated } }

    func guide(_ id: UUID) -> Guide? { guides.first { $0.id == id } }

    /// Adds a new guide or replaces the one with the same id.
    func save(_ guide: Guide) {
        var changed = guide
        changed.updated = Date()
        if let index = guides.firstIndex(where: { $0.id == guide.id }) { guides[index] = changed } else { guides.append(changed) }
        write()
    }

    /// The guide and every photo only it used.
    func delete(_ id: UUID) {
        guard let gone = guide(id) else { return }
        guides.removeAll { $0.id == id }
        let stillUsed = Set(guides.flatMap(\.files))
        GuidePhotos.delete(gone.files.subtracting(stillUsed))
        write()
    }

    /// Opened once: the 新 tag goes.
    func markSeen(_ id: UUID) {
        guard let index = guides.firstIndex(where: { $0.id == id }), guides[index].isNew else { return }
        guides[index].isNew = false
        write()
    }

    // MARK: Opening from the talk button

    func openList() { route = .list }

    func open(_ id: String) {
        if let uuid = UUID(uuidString: id), guide(uuid) != nil { route = .guide(uuid) } else { route = .list }
    }

    /// For the rules: each guide as a how-to they can match by name or trigger word. `guide` tells them to open it, not read it.
    var forRules: [[String: Any]] {
        guides.map { guide in
            ["id": guide.id.uuidString, "title": guide.title, "keywords": guide.triggers, "steps": guide.visibleSteps.map(\.zh), "guide": true]
        }
    }

    // MARK: Receiving a guide from another phone

    /// A .doudouguide file was opened (AirDrop, Files, Messages).
    func receive(_ url: URL) {
        let allowed = url.startAccessingSecurityScopedResource()
        defer { if allowed { url.stopAccessingSecurityScopedResource() } }
        guard let data = try? Data(contentsOf: url), let parcel = GuideFile.read(data) else {
            incoming = .refused
            return
        }
        // Sent again: the old copy is replaced, without asking (Maggie, 2026-12-21).
        if guide(parcel.guide.id) != nil {
            add(parcel.guide, photos: parcel.photos)
            if route == nil { route = .list }
            return
        }
        incoming = .ready(parcel.guide, photos: parcel.photos)
    }

    /// She said yes: the photos are saved and the guide joins the list with the 新 tag.
    func add(_ received: Guide, photos: [String: Data]) {
        var renamed: [String: String] = [:]
        for (name, data) in photos {
            if let saved = GuidePhotos.save(data) { renamed[name] = saved }
        }
        var arrived = received
        arrived.isNew = true
        for s in arrived.steps.indices {
            arrived.steps[s].photos = arrived.steps[s].photos.compactMap { photo in
                guard let file = renamed[photo.file] else { return nil }
                var kept = photo
                kept.file = file
                kept.arrow = photo.arrow?.clamped()
                return kept
            }
        }
        let old = guide(arrived.id)?.files ?? []
        save(arrived)
        GuidePhotos.delete(old.subtracting(Set(guides.flatMap(\.files))))
    }

    private func write() {
        guard let data = try? JSONEncoder().encode(guides) else { return }
        try? data.write(to: file, options: [.atomic, .completeFileProtection])
    }
}
