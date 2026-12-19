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
