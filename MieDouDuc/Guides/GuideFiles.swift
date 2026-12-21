import CoreTransferable
import Foundation
import UIKit
import UniformTypeIdentifiers

// MARK: - Photos of the guides

/// The guides' photos: JPEGs about 1600 px on the long side, in the app's own folder. No photo leaves the phone
/// unless the family sends a guide themselves.
enum GuidePhotos {
    static let longSide: CGFloat = 1600
    static let quality: CGFloat = 0.8

    /// Application Support/Guides: the JSON file and the Photos folder.
    static var home: URL {
        let base = FileManager.default.urls(for: .applicationSupportDirectory, in: .userDomainMask).first ?? FileManager.default.temporaryDirectory
        return base.appendingPathComponent("Guides", isDirectory: true)
    }

    static var folder: URL { home.appendingPathComponent("Photos", isDirectory: true) }

    private static let cache = NSCache<NSString, UIImage>()

    static func url(_ file: String) -> URL { folder.appendingPathComponent((file as NSString).lastPathComponent) }

    /// Any picture's bytes (camera, library, a received guide), shrunk and saved as a new JPEG. nil when it isn't a picture.
    static func save(_ data: Data) -> String? {
        guard let image = UIImage(data: data) else { return nil }
        return save(image)
    }

    static func save(_ image: UIImage) -> String? {
        guard let jpeg = shrunk(image).jpegData(compressionQuality: quality) else { return nil }
        try? FileManager.default.createDirectory(at: folder, withIntermediateDirectories: true)
        let name = UUID().uuidString + ".jpg"
        do {
            try jpeg.write(to: url(name), options: [.atomic, .completeFileProtection])
            return name
        } catch {
            return nil
        }
    }

    static func image(_ file: String) -> UIImage? {
        if let kept = cache.object(forKey: file as NSString) { return kept }
        guard let image = UIImage(contentsOfFile: url(file).path) else { return nil }
        cache.setObject(image, forKey: file as NSString)
        return image
    }

    static func data(_ file: String) -> Data? { try? Data(contentsOf: url(file)) }

    static func delete(_ files: Set<String>) {
        for file in files {
            cache.removeObject(forKey: file as NSString)
            try? FileManager.default.removeItem(at: url(file))
        }
    }

    /// Photos left behind by a cancelled edit. Run when the app starts, before anything is being edited.
    static func removeUnused(keeping used: Set<String>) {
        let all = (try? FileManager.default.contentsOfDirectory(atPath: folder.path)) ?? []
        delete(Set(all).subtracting(used))
    }

    /// Upright, and no bigger than `longSide`.
    static func shrunk(_ image: UIImage) -> UIImage {
        let size = image.size
        let scale = min(1, longSide / max(size.width, size.height, 1))
        let target = CGSize(width: (size.width * scale).rounded(), height: (size.height * scale).rounded())
        let format = UIGraphicsImageRendererFormat()
        format.scale = 1
        return UIGraphicsImageRenderer(size: target, format: format).image { _ in image.draw(in: CGRect(origin: .zero, size: target)) }
    }
}

// MARK: - The .doudouguide file

extension UTType {
    /// Declared in Info.plist (exported type), so AirDrop and Files open it in this app.
    static let doudouGuide = UTType(exportedAs: "com.maggiechen.momhelper.guide")
}

/// One guide in one file: the guide as JSON with its photos inside, so it can go by AirDrop with no server or account.
/// Treated as untrusted when it arrives: text only, photos decoded as pictures and saved again, limits on everything.
enum GuideFile {
    static let format = "doudouguide"
    static let version = 1
    static let maxBytes = 50 * 1024 * 1024
    static let maxSteps = 100
    static let maxText = 2000
    static let maxWords = 20

    struct Parcel: Codable {
        var format: String
        var version: Int
        var guide: Guide
        var photos: [String: Data]          // file name in the guide -> JPEG bytes (base64 in the JSON)
    }

    /// The guide and its photos as one file's bytes.
    static func write(_ guide: Guide) -> Data? {
        var photos: [String: Data] = [:]
        for file in guide.files { photos[file] = GuidePhotos.data(file) }
        var sent = guide
        sent.isNew = false
        for s in sent.steps.indices { sent.steps[s].photos = sent.steps[s].photos.filter { photos[$0.file] != nil } }
        return try? JSONEncoder().encode(Parcel(format: format, version: version, guide: sent, photos: photos))
    }

    /// nil when the file is too big, damaged, from a newer app, or not a guide.
    static func read(_ data: Data) -> (guide: Guide, photos: [String: Data])? {
        guard data.count <= maxBytes, let parcel = try? JSONDecoder().decode(Parcel.self, from: data),
              parcel.format == format, parcel.version <= version else { return nil }
        var guide = parcel.guide
        guard guide.steps.count <= maxSteps else { return nil }
        guide.name = String(guide.name.prefix(maxText / 10))
        guide.keywords = guide.keywords.prefix(maxWords).map { String($0.prefix(40)) }
        var photos: [String: Data] = [:]
        for s in guide.steps.indices {
            var step = guide.steps[s]
            step.zh = String(step.zh.prefix(maxText))
            step.en = String(step.en.prefix(maxText))
            step.original = step.original.map { String($0.prefix(maxText)) }
            step.photos = Array(step.photos.prefix(GuideStep.maxPhotos)).filter { photo in
                guard let bytes = parcel.photos[photo.file], UIImage(data: bytes) != nil else { return false }
                photos[photo.file] = bytes
                return true
            }
            guide.steps[s] = step
        }
        return (guide, photos)
    }

    /// A file in the temporary folder, named after the guide, ready for the share sheet.
    static func temporaryFile(for guide: Guide) -> URL? {
        guard let data = write(guide) else { return nil }
        let safe = guide.title.components(separatedBy: CharacterSet(charactersIn: "/\\:?%*|\"<>")).joined()
        let url = FileManager.default.temporaryDirectory.appendingPathComponent((safe.isEmpty ? "做法" : safe) + ".doudouguide")
        do {
            try data.write(to: url, options: .atomic)
            return url
        } catch {
            return nil
        }
    }
}

/// What the share sheet sends: the file is written only when the family picks where to send it.
struct GuideShareItem: Transferable {
    let guide: Guide

    static var transferRepresentation: some TransferRepresentation {
        FileRepresentation(exportedContentType: .doudouGuide) { item in
            guard let url = GuideFile.temporaryFile(for: item.guide) else { throw CocoaError(.fileWriteUnknown) }
            return SentTransferredFile(url)
        }
    }
}
