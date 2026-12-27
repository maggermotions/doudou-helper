import AVFoundation
import PhotosUI
import SwiftUI
import UIKit
import Vision
import VisionKit

/// One block of words on a photo, with its Chinese. 0 to 1, y counted from the top.
struct PhotoMark: Identifiable, Sendable {
    let id = UUID()
    var text: String
    var chinese = ""
    var x: Double
    var y: Double
    var w: Double
    var h: Double
    var line: Double = 0          // the height of one line of it
}

/// A photo she took or picked, on the camera screen.
struct PhotoShot {
    enum State { case reading, ready, noWords, failed }
    let id = UUID()
    let picture: UIImage
    var marks: [PhotoMark] = []
    var state = State.reading
}

/// Apple's live text reader (the one behind the iPhone camera). It finds the words; we write the Chinese over them.
@MainActor
final class LiveWords: NSObject, ObservableObject, DataScannerViewControllerDelegate {
    struct Box: Identifiable {
        let id: UUID
        let english: String
        let rect: CGRect
    }
    @Published private(set) var boxes: [Box] = []
    @Published private(set) var chinese: [String: String] = [:]
    private var asking = false
    private var held: [UUID: String] = [:]          // the last Chinese for each patch of words, so a one-letter misreading doesn't blink it off
    private var askedToDownload = false             // Apple's download question comes up once, not every few seconds
    /// The screen's translator: used when the quick way can't (iOS doesn't always say the languages are on the phone).
    weak var translator: Translator?

    lazy var scanner: DataScannerViewController = {
        let scanner = DataScannerViewController(recognizedDataTypes: [.text(languages: ["en-US"])], qualityLevel: .balanced,
                                                recognizesMultipleItems: true, isHighFrameRateTrackingEnabled: true,
                                                isGuidanceEnabled: false, isHighlightingEnabled: false)
        scanner.delegate = self
        return scanner
    }()

    /// Once only: asking again while it reads can throw away what it has found. It can't start before the view is up.
    func start() { if !scanner.isScanning { try? scanner.startScanning() } }
    func stop() {
        scanner.stopScanning()
        boxes = []          // or they'd reappear over the next view
    }

    func words(for box: Box) -> String? { chinese[box.english] ?? held[box.id] }

    private func hold() {
        for box in boxes { if let known = chinese[box.english] { held[box.id] = known } }
    }

    func take() async -> UIImage? { try? await scanner.capturePhoto() }

    func dataScanner(_ dataScanner: DataScannerViewController, didAdd addedItems: [RecognizedItem], allItems: [RecognizedItem]) { see(allItems) }
    func dataScanner(_ dataScanner: DataScannerViewController, didUpdate updatedItems: [RecognizedItem], allItems: [RecognizedItem]) { see(allItems) }
    func dataScanner(_ dataScanner: DataScannerViewController, didRemove removedItems: [RecognizedItem], allItems: [RecognizedItem]) { see(allItems) }

    private func see(_ items: [RecognizedItem]) {
        boxes = items.compactMap { item in
            guard case .text(let found) = item else { return nil }
            let words = found.transcript.replacingOccurrences(of: "\n", with: " ")
            guard words.contains(where: { $0.isASCII && $0.isLetter }) else { return nil }
            let corners = [found.bounds.topLeft, found.bounds.topRight, found.bounds.bottomLeft, found.bounds.bottomRight]
            let left = corners.map(\.x).min() ?? 0, right = corners.map(\.x).max() ?? 0
            let top = corners.map(\.y).min() ?? 0, bottom = corners.map(\.y).max() ?? 0
            return Box(id: item.id, english: words, rect: CGRect(x: left, y: top, width: right - left, height: bottom - top))
        }
        hold()
        translate()
    }

    /// One request at a time; words already translated are remembered.
    private func translate() {
        guard !asking else { return }
        let new = Array(Set(boxes.map(\.english).filter { chinese[$0] == nil }))
        guard !new.isEmpty else { return }
        asking = true
        Task {
            var found = await Translator.now(new)
            if found == nil, !askedToDownload, let translator {
                askedToDownload = true
                found = await translator.translate(new, toEnglish: false)
            }
            if let found {
                for (english, answer) in zip(new, found) { chinese[english] = answer }
                hold()
            }
            else { try? await Task.sleep(for: .seconds(3)) }          // don't ask again on every camera frame
            asking = false
            if found != nil { translate() }
        }
    }
}

private struct LivePicture: UIViewControllerRepresentable {
    let words: LiveWords
    func makeUIViewController(context: Context) -> DataScannerViewController { words.scanner }
    func updateUIViewController(_ scanner: DataScannerViewController, context: Context) { words.start() }
}

/// Chinese written over the English. Pressing it reads it to her.
private struct WordBox: View {
    let chinese: String
    let width: CGFloat
    let height: CGFloat
    let read: () -> Void

    var body: some View {
        Button(action: read) {
            Text(chinese).sized(D.Text.body, .semibold).foregroundStyle(Color.ink).multilineTextAlignment(.center)
                .minimumScaleFactor(0.4)          // long Chinese shrinks to stay over its own words
                .frame(width: width, height: height)
                .background(Color.cream, in: RoundedRectangle(cornerRadius: D.Radius.box))
        }
        .buttonStyle(SoftPress())
    }
}

/// Pinch and drag on whatever is inside.
private struct Zoomable<Content: View>: UIViewRepresentable {
    let content: Content
    @Environment(\.textSetting) private var textSetting          // her text size doesn't cross into the zoom view by itself

    final class Coordinator: NSObject, UIScrollViewDelegate {
        let host: UIHostingController<AnyView>
        init(_ view: AnyView) { host = UIHostingController(rootView: view) }
        func viewForZooming(in scrollView: UIScrollView) -> UIView? { host.view }
    }

    private var inside: AnyView { AnyView(content.environment(\.textSetting, textSetting)) }

    func makeCoordinator() -> Coordinator { Coordinator(inside) }

    func makeUIView(context: Context) -> UIScrollView {
        let scroll = UIScrollView()
        scroll.delegate = context.coordinator
        scroll.maximumZoomScale = 5
        scroll.showsVerticalScrollIndicator = false
        scroll.showsHorizontalScrollIndicator = false
        context.coordinator.host.safeAreaRegions = []
        guard let inside = context.coordinator.host.view else { return scroll }
        inside.backgroundColor = .clear
        inside.translatesAutoresizingMaskIntoConstraints = false
        scroll.addSubview(inside)
        NSLayoutConstraint.activate([
            inside.leadingAnchor.constraint(equalTo: scroll.contentLayoutGuide.leadingAnchor),
            inside.trailingAnchor.constraint(equalTo: scroll.contentLayoutGuide.trailingAnchor),
            inside.topAnchor.constraint(equalTo: scroll.contentLayoutGuide.topAnchor),
            inside.bottomAnchor.constraint(equalTo: scroll.contentLayoutGuide.bottomAnchor),
            inside.widthAnchor.constraint(equalTo: scroll.frameLayoutGuide.widthAnchor),
            inside.heightAnchor.constraint(equalTo: scroll.frameLayoutGuide.heightAnchor),
        ])
        return scroll
    }

    func updateUIView(_ scroll: UIScrollView, context: Context) { context.coordinator.host.rootView = inside }
}

/// Point and see Chinese, take or pick a photo, or look at one again. Back goes one step.
struct CameraScreen: View {
    @ObservedObject var assistant: Assistant
    @EnvironmentObject private var store: Store
    @StateObject private var live = LiveWords()
    @State private var chosen: PhotosPickerItem?
    @State private var picking = false
    @State private var original = false          // "see English": the Chinese is put away
    @State private var taking = false
    @State private var picked: [PhotoMark] = []          // the part she tapped, shown large
    @State private var access = AVCaptureDevice.authorizationStatus(for: .video)

    private var english: Bool { store.showEnglish }
    private var usable: Bool { access == .authorized && DataScannerViewController.isSupported && DataScannerViewController.isAvailable }

    var body: some View {
        VStack(spacing: D.Space.inset) {
            NavTopBar(onBack: { if picked.isEmpty { assistant.cameraBack() } else { wholePhoto() } })
            if let shot = assistant.shot {
                shown(shot)
            } else {
                pointing
            }
        }
        .padding(.horizontal, D.Space.edge)
        .padding(.bottom, D.Space.inset)
        .foregroundStyle(Color.ink)
        .background { CloudSky() }
        .background { TranslationWorker(translator: assistant.translator) }          // Apple's download question shows above this screen
        .onChange(of: assistant.shot?.id) { _, _ in picked = [] }
        .photosPicker(isPresented: $picking, selection: $chosen, matching: .images)
        .task {
            if assistant.albumFirst { assistant.albumFirst = false; picking = true }
            if access == .notDetermined {
                _ = await AVCaptureDevice.requestAccess(for: .video)
                access = AVCaptureDevice.authorizationStatus(for: .video)
            }
        }
        .onChange(of: chosen) { _, item in
            guard let item else { return }
            let visit = assistant.visit
            Task {
                let data = try? await item.loadTransferable(type: Data.self)
                chosen = nil
                guard assistant.visit == visit, assistant.cameraOpen else { return }          // she pressed Back meanwhile
                if let picture = data.flatMap({ UIImage(data: $0) }) { original = false; assistant.tookPicture(picture) } else { assistant.readOut("没拿到照片，请再选一次。") }
            }
        }
    }

    private func title(_ chinese: String, _ inEnglish: String) -> some View {
        VStack(spacing: 0) {
            Text(chinese).sized(D.Text.talk, .semibold)
            if english { Text(inEnglish).sized(D.Text.small) }
        }
    }

    private func choose(_ look: ButtonLook) -> some View {
        DouDouButton(look: look, title: "从相册选", meaning: english ? "Choose a photo" : nil) { picking = true }
    }

    private func again(_ look: ButtonLook) -> some View {
        DouDouButton(look: look, title: "再拍一张", meaning: english ? "Take another" : nil) {
            assistant.speaker.stop()
            original = false
            assistant.shot = nil
        }
    }

    // MARK: the live camera

    @ViewBuilder private var pointing: some View {
        if usable {
            title("对准文字", "Point at the words")
            LivePicture(words: live)
                .overlay {
                    ForEach(live.boxes) { box in
                        if let chinese = live.words(for: box), !chinese.isEmpty {
                            WordBox(chinese: chinese, width: box.rect.width, height: box.rect.height) { assistant.readOut(chinese) }
                                .position(x: box.rect.midX, y: box.rect.midY)
                        }
                    }
                }
                .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
                .task {
                    while !Task.isCancelled {          // keeps asking until the camera is up and reading
                        live.start()
                        try? await Task.sleep(for: .seconds(1))
                    }
                }
                .onAppear { live.translator = assistant.translator }
                .onDisappear { live.stop(); live.translator = nil }          // a late live request must not cancel the photo's translation
            DouDouButton(look: .main, title: taking ? "等一等…" : "拍照翻译", glyph: .system("camera.fill"), meaning: english ? "Take and translate" : nil) {
                guard !taking else { return }
                taking = true
                let visit = assistant.visit
                Task {
                    let picture = await live.take()
                    taking = false
                    guard assistant.visit == visit, assistant.cameraOpen else { return }
                    if let picture { original = false; assistant.tookPicture(picture) } else { assistant.readOut("没拍到，请再按一次。") }
                }
            }
            HStack(spacing: D.Space.gap) {
                choose(.main)
                if assistant.lastShot != nil {
                    DouDouButton(look: .main, title: "看上一张", meaning: english ? "Last photo" : nil) { original = false; assistant.seePhoto() }
                }
            }
        } else {
            title("开不到相机", "The camera is off")
            Spacer(minLength: 0)
            Text("相机关了").sized(D.Text.body, .semibold)
            Spacer(minLength: 0)
            DouDouButton(look: .main, title: "打开设置", meaning: english ? "Open Settings" : nil) {
                if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
            }
            choose(.main)
        }
    }

    // MARK: a photo

    /// Pinch to make the words bigger, as in the iPhone's Photos.
    private func photo(_ shot: PhotoShot) -> some View {
        Zoomable(content: marked(shot))
            .id(shot.id)
            .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
            .frame(maxHeight: .infinity)
    }

    private func marked(_ shot: PhotoShot) -> some View {
        Image(uiImage: shot.picture)
            .resizable()
            .aspectRatio(contentMode: .fit)
            .overlay {
                GeometryReader { area in
                    ZStack {
                        if !original {
                            ForEach(shot.marks) { mark in
                                let width = area.size.width * mark.w, height = area.size.height * mark.h
                                WordBox(chinese: mark.chinese, width: width, height: height) {}
                                    .position(x: area.size.width * mark.x + width / 2, y: area.size.height * mark.y + height / 2)
                            }
                        }
                    }
                    .frame(width: area.size.width, height: area.size.height)
                    .allowsHitTesting(false)          // the whole photo takes the tap, so she needn't hit a small box
                    .background {
                        Color.clear.contentShape(Rectangle())
                            .onTapGesture { point in pick(shot.marks, x: point.x / area.size.width, y: point.y / area.size.height) }
                    }
                }
            }
    }

    /// The words nearest her finger and up to four that sit with them, in reading order.
    private func pick(_ marks: [PhotoMark], x: Double, y: Double) {
        func far(_ mark: PhotoMark) -> Double {
            hypot(max(mark.x - x, 0, x - mark.x - mark.w), max(mark.y - y, 0, y - mark.y - mark.h))
        }
        guard let first = marks.min(by: { far($0) < far($1) }) else { return }
        var part = [first], rest = marks.filter { $0.id != first.id }
        while part.count < 5, let next = rest.firstIndex(where: { mark in
            part.contains { near in
                let gap = max(mark.y - near.y - near.h, near.y - mark.y - mark.h)
                return gap < min(mark.line, near.line) * 1.5 && mark.x < near.x + near.w && near.x < mark.x + mark.w
            }
        }) {
            part.append(rest.remove(at: next))
        }
        picked = part.sorted { $0.y < $1.y }          // shown, not read: words off a photo can be in pieces
    }

    private func wholePhoto() {
        assistant.speaker.stop()
        picked = []
    }

    /// Large, as ordinary text; a long paragraph scrolls. A tap on one reads it.
    @ViewBuilder private var close: some View {
        ScrollView {
            VStack(spacing: D.Space.inset) {
                ForEach(picked) { mark in
                    Button { assistant.readOut(mark.chinese) } label: {
                        VStack(alignment: .leading, spacing: D.Space.line) {
                            Text(mark.chinese).sized(D.Text.talk, .semibold)
                            if english { Text(mark.text).sized(D.Text.small).foregroundStyle(D.quietInk) }
                        }
                        .multilineTextAlignment(.leading)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(D.Space.edge)
                        .card()
                    }
                    .buttonStyle(SoftPress())
                }
            }
        }
        HStack(spacing: D.Space.gap) {
            DouDouButton(look: .main, title: "看全部", meaning: english ? "See whole photo" : nil) { wholePhoto() }
            again(.main)
        }
    }

    @ViewBuilder private func shown(_ shot: PhotoShot) -> some View {
        switch shot.state {
        case .reading:
            photo(shot)
            WaitLine(english: english)
        case .ready:
            if picked.isEmpty {
                if !shot.marks.isEmpty {
                    VStack(spacing: 0) {
                        Text("点你想看的字").sized(D.Text.body, .semibold)
                        if english { Text("Tap the words you want to see").sized(D.Text.small) }
                    }
                }
                photo(shot)
                HStack(spacing: D.Space.gap) {
                    DouDouButton(look: .other, title: original ? "看中文" : "看原文", meaning: english ? (original ? "See Chinese" : "See English") : nil) { original.toggle() }
                    again(.main)
                }
            } else {
                close
            }
        case .noWords:
            title("看不到字", "No words found")
            photo(shot)
            HStack(spacing: D.Space.gap) {
                again(.main)
                choose(.main)
            }
        case .failed:
            title("现在翻译不了", "Can't translate right now")
            photo(shot)
            HStack(spacing: D.Space.gap) {
                DouDouButton(look: .main, title: "再试一次", meaning: english ? "Try again" : nil) { assistant.tookPicture(shot.picture) }
                again(.main)
            }
        }
    }
}
