import AVFoundation
import ActivityKit
import AlarmKit
import Contacts
import ContactsUI
import CoreLocation
import EventKit
import MapKit
import Speech
import SwiftUI
import UIKit
import UserNotifications
import Vision

/// One line of words in a picture. 0 to 1, y counted from the top.
struct PhotoLine: Sendable {
    let text: String
    let x: Double
    let y: Double
    let w: Double
    let h: Double
}

/// Reads the words in a picture, on the iPhone itself. The picture isn't saved or sent anywhere.
enum PhotoReader {
    static func read(_ picture: UIImage) async -> [PhotoLine] {
        guard let image = picture.cgImage else { return [] }
        let up = orientation(picture.imageOrientation)
        return await Task.detached(priority: .userInitiated) { () -> [PhotoLine] in
            let both = words(in: image, up, languages: ["en-US", "zh-Hans", "zh-Hant"])
            return both ?? words(in: image, up, languages: ["en-US"]) ?? []
        }.value
    }

    /// Lines that sit together become one block, so a sentence is translated whole.
    static func blocks(_ lines: [PhotoLine]) -> [PhotoMark] {
        var blocks: [(mark: PhotoMark, line: Double)] = []
        for line in lines.sorted(by: { $0.y < $1.y }) {
            let near = blocks.lastIndex { block in
                let gap = line.y - (block.mark.y + block.mark.h)
                return gap > -line.h && gap < line.h * 0.7 && (abs(line.x - block.mark.x) < line.h * 1.5 || abs(line.x + line.w / 2 - block.mark.x - block.mark.w / 2) < line.h * 1.5)          // same left edge, or centred
                    && line.h > block.line * 0.7 && line.h < block.line * 1.4
            }
            guard let near else {
                blocks.append((PhotoMark(text: line.text, x: line.x, y: line.y, w: line.w, h: line.h, line: line.h), line.h))
                continue
            }
            var mark = blocks[near].mark
            let right = max(mark.x + mark.w, line.x + line.w), bottom = max(mark.y + mark.h, line.y + line.h)
            mark.x = min(mark.x, line.x)
            mark.w = right - mark.x
            mark.h = bottom - mark.y
            mark.text += " " + line.text
            blocks[near] = (mark, line.h)
        }
        return blocks.map(\.mark)
    }

    private nonisolated static func words(in image: CGImage, _ up: CGImagePropertyOrientation, languages: [String]) -> [PhotoLine]? {
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = true
        request.recognitionLanguages = languages
        do { try VNImageRequestHandler(cgImage: image, orientation: up).perform([request]) } catch { return nil }
        var lines: [PhotoLine] = []
        for seen in request.results ?? [] {
            guard let best = seen.topCandidates(1).first, best.confidence >= 0.3 else { continue }
            let box = seen.boundingBox
            lines.append(PhotoLine(text: best.string, x: Double(box.minX), y: Double(1 - box.maxY), w: Double(box.width), h: Double(box.height)))
        }
        return lines
    }

    private static func orientation(_ way: UIImage.Orientation) -> CGImagePropertyOrientation {
        switch way {
        case .up: return .up
        case .down: return .down
        case .left: return .left
        case .right: return .right
        case .upMirrored: return .upMirrored
        case .downMirrored: return .downMirrored
        case .leftMirrored: return .leftMirrored
        case .rightMirrored: return .rightMirrored
        @unknown default: return .up
        }
    }
}
