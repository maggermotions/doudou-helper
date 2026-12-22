import AVFoundation
import Photos
import SwiftUI
import UIKit
import VisionKit

/// The top bar of each tool: a big way back, and what this screen is.
private struct ToolBar: View {
    let title: String
    let close: () -> Void
    var body: some View {
        HStack {
            Button(action: close) {
                HStack(spacing: D.Space.gap) {
                    Image(systemName: "chevron.left").sized(D.Text.body, .bold)
                    Text("返回").sized(D.Text.body, .semibold)
                }
                .foregroundStyle(Color.jadeInk)          // a plain button: white, jade-ink words, jade line, 8 pt corners
                .padding(.horizontal, D.Space.edge)
                .frame(minHeight: D.Tap.button)
                .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box)).overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1))
            }
            .buttonStyle(SoftPress())
            Spacer()
            Text(title).sized(D.Text.body, .semibold).foregroundStyle(Color.ink)
        }
        .padding(.horizontal, D.Space.edge)
        .padding(.top, D.Space.gap)
    }
}

/// A big round button for the tools.
private struct ToolButton: View {
    let icon: String
    let words: String
    var on = false
    let press: () -> Void
    var body: some View {
        Button(action: press) {
            VStack(spacing: D.Space.inline) {
                Image(systemName: icon).sized(D.Icon.large, .bold)
                Text(words).sized(D.Text.note, .semibold)
            }
            .foregroundStyle(on ? Color.white : Color.ink)
            .frame(maxWidth: .infinity, minHeight: 76)
            .background(on ? Color.jade : Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
            .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.jade, lineWidth: 1))
        }
        .buttonStyle(SoftPress())
    }
}

// MARK: - Magnifier

/// The back camera, zoomed, with the light. Nothing is saved.
@MainActor
final class LiveCamera: ObservableObject {
    let session = AVCaptureSession()
    @Published var zoom: CGFloat = 2
    @Published var light = false
    private var device: AVCaptureDevice?

    func start() {
        guard device == nil, let camera = AVCaptureDevice.default(.builtInWideAngleCamera, for: .video, position: .back),
              let input = try? AVCaptureDeviceInput(device: camera), session.canAddInput(input) else { return }
        device = camera
        session.beginConfiguration()
        session.sessionPreset = .high
        session.addInput(input)
        session.commitConfiguration()
        let running = session
        Task.detached { running.startRunning() }
        set(zoom: zoom)
    }

    func stop() {
        light = false
        setLight()
        let running = session
        Task.detached { running.stopRunning() }
    }

    func set(zoom wanted: CGFloat) {
        guard let device else { return }
        let most = min(device.activeFormat.videoMaxZoomFactor, 10)
        zoom = max(1, min(most, wanted))
        if (try? device.lockForConfiguration()) != nil {
            device.videoZoomFactor = zoom
            if device.isFocusModeSupported(.continuousAutoFocus) { device.focusMode = .continuousAutoFocus }
            device.unlockForConfiguration()
        }
    }

    func toggleLight() {
        light.toggle()
        setLight()
    }

    private func setLight() {
        guard let device, device.hasTorch, (try? device.lockForConfiguration()) != nil else { return }
        if light { try? device.setTorchModeOn(level: AVCaptureDevice.maxAvailableTorchLevel) } else { device.torchMode = .off }
        device.unlockForConfiguration()
    }
}

private final class PreviewView: UIView {
    override class var layerClass: AnyClass { AVCaptureVideoPreviewLayer.self }
    var preview: AVCaptureVideoPreviewLayer { layer as! AVCaptureVideoPreviewLayer }
}

private struct CameraPreview: UIViewRepresentable {
    let session: AVCaptureSession
    func makeUIView(context: Context) -> PreviewView {
        let view = PreviewView()
        view.preview.session = session
        view.preview.videoGravity = .resizeAspectFill
        return view
    }
    func updateUIView(_ view: PreviewView, context: Context) {}
}

struct MagnifierScreen: View {
    let close: () -> Void
    @StateObject private var camera = LiveCamera()
    @State private var pinchStart: CGFloat?

    var body: some View {
        VStack(spacing: D.Space.inset) {
            ToolBar(title: "放大镜", close: close)
            CameraPreview(session: camera.session)
                .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
                .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.gold, lineWidth: 2))
                .padding(.horizontal, D.Space.inset)
                .gesture(MagnificationGesture()
                    .onChanged { scale in
                        if pinchStart == nil { pinchStart = camera.zoom }
                        camera.set(zoom: (pinchStart ?? 1) * scale)
                    }
                    .onEnded { _ in pinchStart = nil })
                .accessibilityLabel("放大的画面")
            Text("放大 \(Int(camera.zoom.rounded())) 倍").sized(D.Text.body, .semibold).foregroundStyle(Color.ink)
            HStack(spacing: D.Space.gap) {
                ToolButton(icon: "minus.magnifyingglass", words: "小一点") { camera.set(zoom: camera.zoom - 1) }
                ToolButton(icon: "plus.magnifyingglass", words: "大一点") { camera.set(zoom: camera.zoom + 1) }
                ToolButton(icon: camera.light ? "flashlight.on.fill" : "flashlight.off.fill", words: camera.light ? "关灯" : "开灯", on: camera.light) { camera.toggleLight() }
            }
            .padding(.horizontal, D.Space.inset)
            .padding(.bottom, D.Space.inset)
        }
        .background(Color.cream.ignoresSafeArea())
        .onAppear { camera.start() }
        .onDisappear { camera.stop() }
    }
}

// MARK: - QR codes

/// Apple's live scanner, looking only for QR codes. The first one it reads goes to DouDou.
private struct QRScanner: UIViewControllerRepresentable {
    let found: (String) -> Void

    func makeCoordinator() -> Coordinator { Coordinator(found: found) }

    func makeUIViewController(context: Context) -> DataScannerViewController {
        let scanner = DataScannerViewController(recognizedDataTypes: [.barcode(symbologies: [.qr])], qualityLevel: .balanced,
                                                recognizesMultipleItems: false, isHighFrameRateTrackingEnabled: false, isHighlightingEnabled: true)
        scanner.delegate = context.coordinator
        return scanner
    }

    func updateUIViewController(_ scanner: DataScannerViewController, context: Context) {
        if !scanner.isScanning { try? scanner.startScanning() }
    }

    static func dismantleUIViewController(_ scanner: DataScannerViewController, coordinator: Coordinator) { scanner.stopScanning() }

    @MainActor final class Coordinator: NSObject, DataScannerViewControllerDelegate {
        let found: (String) -> Void
        var done = false
        init(found: @escaping (String) -> Void) { self.found = found }
        func dataScanner(_ scanner: DataScannerViewController, didAdd items: [RecognizedItem], allItems: [RecognizedItem]) {
            guard !done else { return }
            for item in items {
                if case .barcode(let code) = item, let words = code.payloadStringValue, !words.isEmpty {
                    done = true
                    UINotificationFeedbackGenerator().notificationOccurred(.success)
                    found(words)
                    return
                }
            }
        }
    }
}

struct QRScreen: View {
    let close: () -> Void
    let found: (String) -> Void

    var body: some View {
        VStack(spacing: D.Space.inset) {
            ToolBar(title: "扫 QR code", close: close)
            if DataScannerViewController.isSupported && DataScannerViewController.isAvailable {
                QRScanner(found: found)
                    .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
                    .overlay(RoundedRectangle(cornerRadius: D.Radius.box).strokeBorder(Color.gold, lineWidth: 2))
                    .padding(.horizontal, D.Space.inset)
                Text("把 QR code 放在框里，拿稳一点").sized(D.Text.body, .semibold).foregroundStyle(Color.ink).padding(.bottom, D.Space.edge)
            } else {
                Spacer()
                Text("相机用不了。请在设置里允许相机。").sized(D.Text.body, .semibold).foregroundStyle(Color.ink).multilineTextAlignment(.center).padding()
                Spacer()
            }
        }
        .background(Color.cream.ignoresSafeArea())
    }
}

// MARK: - Photos

/// Her latest photos, one at a time, big. Swipe or press the arrows.
@MainActor
final class RecentPhotos: ObservableObject {
    @Published var pictures: [PHAsset] = []
    @Published var allowed = true

    func load() async {
        let status = await PHPhotoLibrary.requestAuthorization(for: .readWrite)
        allowed = status == .authorized || status == .limited
        guard allowed else { return }
        let options = PHFetchOptions()
        options.sortDescriptors = [NSSortDescriptor(key: "creationDate", ascending: false)]
        options.fetchLimit = 60
        let found = PHAsset.fetchAssets(with: .image, options: options)
        var list: [PHAsset] = []
        found.enumerateObjects { asset, _, _ in list.append(asset) }
        pictures = list
    }

    /// The whole picture, for sharing.
    func full(_ asset: PHAsset) async -> UIImage? {
        await withCheckedContinuation { done in
            let options = PHImageRequestOptions()
            options.deliveryMode = .highQualityFormat
            options.isNetworkAccessAllowed = true
            options.isSynchronous = false
            var sent = false
            PHImageManager.default().requestImage(for: asset, targetSize: PHImageManagerMaximumSize, contentMode: .aspectFit, options: options) { image, info in
                let small = (info?[PHImageResultIsDegradedKey] as? Bool) ?? false
                guard !small, !sent else { return }
                sent = true
                done.resume(returning: image)
            }
        }
    }

    /// The iPhone asks her itself before deleting, and keeps it in Recently Deleted for 30 days.
    func delete(_ asset: PHAsset) async -> Bool {
        do {
            try await PHPhotoLibrary.shared().performChanges { PHAssetChangeRequest.deleteAssets([asset] as NSArray) }
            pictures.removeAll { $0.localIdentifier == asset.localIdentifier }
            return true
        } catch { return false }
    }
}

/// Apple's share sheet: WeChat, WhatsApp, Messages, whatever is on her phone.
struct SharePicture: Identifiable {
    let id = UUID()
    let image: UIImage
}

private struct ShareSheet: UIViewControllerRepresentable {
    let image: UIImage
    func makeUIViewController(context: Context) -> UIActivityViewController { UIActivityViewController(activityItems: [image], applicationActivities: nil) }
    func updateUIViewController(_ sheet: UIActivityViewController, context: Context) {}
}

private struct OnePhoto: View {
    let asset: PHAsset
    @State private var picture: UIImage?
    var body: some View {
        Group {
            if let picture {
                Image(uiImage: picture).resizable().scaledToFit()
            } else {
                ProgressView().controlSize(.large)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .task {
            let options = PHImageRequestOptions()
            options.deliveryMode = .highQualityFormat
            options.isNetworkAccessAllowed = true
            let side = UIScreen.main.bounds.width * UIScreen.main.scale
            PHImageManager.default().requestImage(for: asset, targetSize: CGSize(width: side, height: side * 1.4), contentMode: .aspectFit, options: options) { image, _ in
                if let image { picture = image }
            }
        }
    }
}

struct PhotosScreen: View {
    let close: () -> Void
    @StateObject private var photos = RecentPhotos()
    @State private var shown = 0
    @State private var sharing: SharePicture?
    @State private var busy = false

    var body: some View {
        VStack(spacing: D.Space.inset) {
            ToolBar(title: "我的照片", close: close)
            if !photos.allowed {
                Spacer()
                Text("都都看不到照片。请家人在设置里允许“照片”。").sized(D.Text.body, .semibold).foregroundStyle(Color.ink).multilineTextAlignment(.center).padding()
                Spacer()
            } else if photos.pictures.isEmpty {
                Spacer()
                ProgressView().controlSize(.large)
                Spacer()
            } else {
                TabView(selection: $shown) {
                    // Keyed by the photo itself, so a deleted one leaves the screen at once.
                    ForEach(Array(photos.pictures.enumerated()), id: \.element.localIdentifier) { index, asset in
                        OnePhoto(asset: asset).id(asset.localIdentifier).tag(index)
                    }
                }
                .tabViewStyle(.page(indexDisplayMode: .never))
                .background(Color.black.opacity(0.04), in: RoundedRectangle(cornerRadius: D.Radius.box))
                .padding(.horizontal, D.Space.inset)
                if shown < photos.pictures.count, let date = photos.pictures[shown].creationDate {
                    Text(date.dayWords + "  ·  第 \(shown + 1) 张").sized(D.Text.body, .semibold).foregroundStyle(Color.ink)
                }
                HStack(spacing: D.Space.gap) {
                    ToolButton(icon: "chevron.left", words: "上一张") { withAnimation { shown = max(0, shown - 1) } }
                    ToolButton(icon: "chevron.right", words: "下一张") { withAnimation { shown = min(photos.pictures.count - 1, shown + 1) } }
                }
                .padding(.horizontal, D.Space.inset)
                HStack(spacing: D.Space.gap) {
                    ToolButton(icon: "square.and.arrow.up", words: "分享 (微信等)") {
                        guard !busy, shown < photos.pictures.count else { return }
                        busy = true
                        Task {
                            if let image = await photos.full(photos.pictures[shown]) { sharing = SharePicture(image: image) }
                            busy = false
                        }
                    }
                    ToolButton(icon: "trash", words: "删除") {
                        guard !busy, shown < photos.pictures.count else { return }
                        busy = true
                        Task {
                            if await photos.delete(photos.pictures[shown]) { shown = min(shown, max(0, photos.pictures.count - 1)) }
                            busy = false
                        }
                    }
                }
                .padding(.horizontal, D.Space.inset)
                .padding(.bottom, D.Space.inset)
            }
        }
        .background(Color.cream.ignoresSafeArea())
        .sheet(item: $sharing) { picture in ShareSheet(image: picture.image).presentationDetents([.medium, .large]) }
        .task { await photos.load() }
    }
}
