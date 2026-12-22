import AVFoundation
import PhotosUI
import SwiftUI
import UIKit

// MARK: - 做法 edit mode (simple, English, for whoever edits; not designed for older users)
//
// Reached by the pencil on an open guide. Mom and Maggie have the same access, delete included. Every delete asks once,
// in one plain iOS alert (No is the bold, safe button). Steps reorder by the ☰ handle, can be hidden (the eye), and are
// edited one at a time. Changes to the step list save at once; a step's own screen saves with Save.

/// Mockups I, L, M, AC, AD: name, trigger words, the steps, send, delete.
struct GuideEditView: View {
    @ObservedObject var guides: GuideStore
    let id: UUID
    @Binding var path: [GuidePage]
    @State private var renaming = false
    @State private var newName = ""
    @State private var deleting = false

    var body: some View {
        VStack(spacing: 0) {
            if let guide = guides.guide(id) {
                GuideTopBar(title: "Edit: " + (guide.name.isEmpty ? guide.title : guide.name), back: { path.removeLast() })
                form(guide)
                DouDouButton(variant: .solid, title: "Done", minHeight: D.Tap.button) { path.removeLast() }
                    .accessibilityIdentifier("guideEditDone")
                    .padding(.horizontal, D.Space.edge)
                    .padding(.bottom, D.Space.gap)
            } else {
                Spacer()
            }
        }
        .background(GuideBackground())
        .toolbar(.hidden, for: .navigationBar)
        .alert("Rename guide", isPresented: $renaming) {
            TextField("Washer", text: $newName)
            Button("Cancel", role: .cancel) {}
            Button("Save") { change { $0.name = newName.trimmingCharacters(in: .whitespacesAndNewlines) } }
        }
        .alert("Delete this guide?", isPresented: $deleting) {
            Button("No", role: .cancel) {}
            Button("Yes") {
                guides.delete(id)
                path = []
            }
        } message: {
            Text("删除「\(guides.guide(id)?.title ?? "")」和它的相片，啱唔啱？")
        }
    }

    private func form(_ guide: Guide) -> some View {
        let visible = guide.steps.filter { !$0.hidden }.map(\.id)
        return Form {
            Section("Name") {
                HStack {
                    Text(guide.name.isEmpty ? guide.title : guide.name)
                    Spacer()
                    Button { newName = guide.name; renaming = true } label: {
                        Text("Rename").frame(minWidth: D.Tap.min, minHeight: D.Tap.min).contentShape(Rectangle())
                    }
                    .buttonStyle(.borderless)
                }
            }
            Section {
                WordChips(words: Binding(get: { guides.guide(id)?.keywords ?? [] }, set: { words in change { $0.keywords = words } }))
            } header: {
                Text("Trigger words (say any to open it)")
            } footer: {
                Text("Example: 洗衣机点用 · washer how to")
            }
            Section {
                ForEach(guide.steps) { step in
                    StepRow(number: visible.firstIndex(of: step.id).map { $0 + 1 }, step: step,
                            toggle: { change { g in if let i = g.steps.firstIndex(where: { $0.id == step.id }) { g.steps[i].hidden.toggle() } } },
                            edit: { path.append(.step(id, step.id)) })
                }
                .onMove { from, to in change { $0.steps = movedSteps($0.steps, from: from, to: to) } }
                QuietRow(icon: "plus", title: "Add step", tint: Color.jade) {
                    let step = GuideStep()
                    change { $0.steps.append(step) }
                    path.append(.step(id, step.id))
                }
            } header: {
                Text("Steps (\(visible.count) shown)")
            } footer: {
                Text("Drag ☰ to reorder. The eye hides a step from the reading view; hidden steps are not counted.")
            }
            Section {
                ShareLink(item: GuideShareItem(guide: guide), preview: SharePreview(guide.title)) {
                    Label("Send this guide (AirDrop, Messages…)", systemImage: "square.and.arrow.up")
                        .frame(maxWidth: .infinity, minHeight: D.Tap.min, alignment: .leading)
                }
                .buttonStyle(.borderless)
            } footer: {
                Text("The other iPhone needs 咩都得 installed. Sending it again replaces the copy there.")
            }
            Section {
                QuietRow(icon: "trash", title: "Delete this guide") { deleting = true }
            }
        }
        .guideEditorStyle()
        .environment(\.editMode, .constant(.active))          // shows the ☰ handles; there is no swipe-to-delete
    }

    /// Changes the saved guide straight away.
    private func change(_ edit: (inout Guide) -> Void) {
        guard var guide = guides.guide(id) else { return }
        edit(&guide)
        guides.save(guide)
    }
}

/// One step in edit mode: its number (– when hidden), the Chinese and the English, the eye and the pencil. The ☰ is the system's.
private struct StepRow: View {
    let number: Int?
    let step: GuideStep
    let toggle: () -> Void
    let edit: () -> Void

    var body: some View {
        HStack(spacing: D.Space.gap) {
            Text(number.map(String.init) ?? "–").monospacedDigit().foregroundStyle(Color.ink).frame(minWidth: 18)
            VStack(alignment: .leading, spacing: D.Space.line) {
                Text(step.headline.isEmpty ? "New step" : step.headline).lineLimit(2)
                    .foregroundStyle(step.hidden ? D.quietInk : Color.ink)
                if !step.zh.isEmpty && !step.en.isEmpty { Text(step.en).font(.footnote).foregroundStyle(D.quietInk).lineLimit(1) }
                if step.hidden { Text("Hidden").font(.footnote).foregroundStyle(D.quietInk) }
            }
            Spacer(minLength: 0)
            if !step.photos.isEmpty {
                Image(systemName: "photo").font(.footnote).foregroundStyle(D.quietInk).accessibilityLabel("\(step.photos.count) photos")
            }
            Button(action: toggle) {
                Image(systemName: step.hidden ? "eye.slash" : "eye").foregroundStyle(Color.jade)
                    .frame(width: D.Tap.min, height: D.Tap.min).contentShape(Rectangle())
            }
            .buttonStyle(.borderless)
            .accessibilityLabel(step.hidden ? "Show this step" : "Hide this step")
            Button(action: edit) {
                Image(systemName: "pencil").foregroundStyle(Color.jade)
                    .frame(width: D.Tap.min, height: D.Tap.min).contentShape(Rectangle())
            }
            .buttonStyle(.borderless)
            .accessibilityLabel("Edit this step")
        }
    }
}

// MARK: - One step

/// Mockups K, J, S, AE, AG: the step's photos (pencil on each), + Add photo, the Chinese and English lines, Delete step, Save.
struct GuideStepEditView: View {
    @ObservedObject var guides: GuideStore
    let guideID: UUID
    let stepID: UUID
    @Binding var path: [GuidePage]
    @EnvironmentObject private var assistant: Assistant

    @State private var draft = GuideStep()
    @State private var loaded = false
    @State private var photo = 0
    @State private var editingPhoto = false
    @State private var choosing = false          // camera or library?
    @State private var library = false
    @State private var picked: PhotosPickerItem?
    @State private var camera = false
    @State private var cameraRefused = false
    @State private var deleting = false
    @State private var leaving = false
    @State private var translating = false
    @State private var note = ""                 // what the translation did, or why it didn't
    @State private var noteIsForEnglish = false  // which line the note sits under

    private var saved: GuideStep? { guides.guide(guideID)?.steps.first { $0.id == stepID } }
    private var number: Int { (guides.guide(guideID)?.steps.firstIndex { $0.id == stepID } ?? 0) + 1 }

    var body: some View {
        VStack(spacing: 0) {
            GuideTopBar(title: "Edit step \(number)", back: tryBack)
            Form {
                photos
                Section {
                    TextField("按绿色的按钮", text: $draft.zh, axis: .vertical)
                    QuietRow(icon: "arrow.down.doc", title: translating ? "Translating…" : "Translate from English", tint: Color.jade) { translate(toEnglish: false) }
                        .disabled(translating || draft.en.trimmingCharacters(in: .whitespaces).isEmpty)
                    if !note.isEmpty && !noteIsForEnglish { Text(note).font(.footnote).foregroundStyle(D.quietInk) }
                } header: {
                    Text("Chinese (what she sees and hears)")
                }
                Section {
                    TextField("Press the green button", text: $draft.en, axis: .vertical)
                    QuietRow(icon: "arrow.up.doc", title: translating ? "Translating…" : "Translate from Chinese", tint: Color.jade) { translate(toEnglish: true) }
                        .disabled(translating || draft.zh.trimmingCharacters(in: .whitespaces).isEmpty)
                    if !note.isEmpty && noteIsForEnglish { Text(note).font(.footnote).foregroundStyle(D.quietInk) }
                } header: {
                    Text("English (only shown here)")
                } footer: {
                    Text("Tip: the keyboard's microphone lets you speak a line instead of typing.")
                }
                Section {
                    Toggle("Show an Open Settings button", isOn: Binding(get: { draft.opensSettings == true }, set: { draft.opensSettings = $0 ? true : nil }))
                        .frame(minHeight: D.Tap.min)
                }
                Section {
                    QuietRow(icon: "trash", title: "Delete step") { deleting = true }
                }
            }
            .guideEditorStyle()
            DouDouButton(variant: .solid, title: "Save", minHeight: D.Tap.button, action: save)
                .padding(.horizontal, D.Space.edge)
                .padding(.bottom, D.Space.gap)
        }
        .background(GuideBackground())
        .toolbar(.hidden, for: .navigationBar)
        .onAppear {
            guard !loaded else { return }
            loaded = true
            draft = saved ?? GuideStep(id: stepID)
        }
        .navigationDestination(isPresented: $editingPhoto) {
            if draft.photos.indices.contains(photo) {
                GuidePhotoEditView(number: photo + 1, photo: draft.photos[photo]) { result in
                    switch result {
                    case .keep(let changed): if draft.photos.indices.contains(photo) { draft.photos[photo] = changed }
                    case .delete: if draft.photos.indices.contains(photo) { draft.photos.remove(at: photo); photo = max(0, min(photo, draft.photos.count - 1)) }
                    case .cancel: break
                    }
                    editingPhoto = false
                }
            }
        }
        .confirmationDialog("Add a photo", isPresented: $choosing) {
            if UIImagePickerController.isSourceTypeAvailable(.camera) { Button("Take photo") { openCamera() } }
            Button("Choose from library") { library = true }
            Button("Cancel", role: .cancel) {}
        }
        .photosPicker(isPresented: $library, selection: $picked, matching: .images)
        .onChange(of: picked) { _, item in
            guard let item else { return }
            Task {
                if let data = try? await item.loadTransferable(type: Data.self), let file = GuidePhotos.save(data) { addPhoto(file) } else { note = "That photo could not be added. Try another one." }
                picked = nil
            }
        }
        .fullScreenCover(isPresented: $camera) {
            CameraPicker { image in
                camera = false
                if let image, let file = GuidePhotos.save(image) { addPhoto(file) }
            }
            .ignoresSafeArea()
        }
        .alert("Delete this step?", isPresented: $deleting) {
            Button("No", role: .cancel) {}
            Button("Yes") {
                change { $0.steps.removeAll { $0.id == stepID } }
                path.removeLast()
            }
        } message: {
            Text("删除这一步，啱唔啱？")
        }
        .alert("Discard your changes?", isPresented: $leaving) {
            Button("Keep editing", role: .cancel) {}
            Button("Discard") { leave() }
        }
    }

    @ViewBuilder private var photos: some View {
        Section {
            if draft.photos.isEmpty {
                Text("No photo yet").foregroundStyle(D.quietInk)
                    .frame(maxWidth: .infinity, minHeight: 88)
                    .background(Color.white, in: RoundedRectangle(cornerRadius: D.Radius.box))
                    .shadow(color: DouDouTheme.cardShadow, radius: 2.5, x: 0, y: 1)
            } else {
                PhotoCarousel(photos: draft.photos, index: $photo) { i in
                    GuideIconButton(icon: "pencil", label: "Edit photo \(i + 1)", onPhoto: true) {
                        photo = i
                        editingPhoto = true
                    }
                }
                .listRowInsets(EdgeInsets(top: D.Space.inset, leading: D.Space.inset, bottom: D.Space.inset, trailing: D.Space.inset))
            }
            if draft.photos.count < GuideStep.maxPhotos {
                QuietRow(icon: "plus", title: "Add photo", tint: Color.jade) { choosing = true }
            }
            if cameraRefused {
                VStack(alignment: .leading, spacing: D.Space.inline) {
                    Text("The camera needs access. Open Settings to allow the camera for this app, or choose from the library.")
                    Button("Open Settings") { if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) } }
                        .buttonStyle(.borderless)
                        .frame(minHeight: D.Tap.min)
                }
                .padding(D.Space.inset)
                .background(Color.parchment, in: RoundedRectangle(cornerRadius: D.Radius.box))          // warm paper; yellow is the flashlight bar only
            }
        } header: {
            Text("Photos (up to 3)")
        }
    }

    private func addPhoto(_ file: String) {
        guard draft.photos.count < GuideStep.maxPhotos else { return }
        draft.photos.append(GuidePhoto(file: file))
        photo = draft.photos.count - 1
        cameraRefused = false
    }

    private func openCamera() {
        switch AVCaptureDevice.authorizationStatus(for: .video) {
        case .authorized: camera = true
        case .notDetermined:
            Task {
                let yes = await AVCaptureDevice.requestAccess(for: .video)
                if yes { camera = true } else { cameraRefused = true }
            }
        default: cameraRefused = true
        }
    }

    /// Goo Goo translates on the iPhone (Apple's translation). The medicine rule holds for every guide: if a number or a
    /// unit changed, the translation is not used.
    private func translate(toEnglish: Bool) {
        let from = (toEnglish ? draft.zh : draft.en).trimmingCharacters(in: .whitespacesAndNewlines)
        guard !from.isEmpty else { return }
        translating = true
        noteIsForEnglish = toEnglish
        note = "Translating… (if iPhone asks to download a language, allow it)"
        Task {
            // mayDownload: true lets Apple ask to download Chinese or English the first time; the worker for that sits in GuideHub.
            let found = await assistant.translator.translate([from], toEnglish: toEnglish, patience: 60, mayDownload: true)
            translating = false
            guard let line = found?.first?.trimmingCharacters(in: .whitespacesAndNewlines), !line.isEmpty else {
                note = "Translation didn't finish. Check that Chinese (Simplified) and English are downloaded (Settings › Apps › Translate › Downloaded Languages), then try again."
                return
            }
            let result = toEnglish ? line : line.simplified
            guard assistant.brain.numbersKept(from, result) else {
                note = "Not used: the translation changed a number or unit (\"\(result)\"). Please type this line yourself so the numbers stay exact."
                return
            }
            if toEnglish { draft.en = result } else { draft.zh = result }
            draft.original = from
            draft.source = toEnglish ? "typed-zh" : "typed-en"
            note = "Goo Goo translated this. Check it reads right before you save."
        }
    }

    private var changed: Bool { draft != (saved ?? GuideStep(id: stepID)) }

    private func tryBack() {
        if changed { leaving = true } else { leave() }
    }

    /// Back without saving. A step that was never filled in is not kept.
    private func leave() {
        if let saved, saved.zh.isEmpty, saved.en.isEmpty, saved.photos.isEmpty { change { $0.steps.removeAll { $0.id == stepID } } }
        path.removeLast()
    }

    private func save() {
        var step = draft
        step.zh = step.zh.trimmingCharacters(in: .whitespacesAndNewlines).simplified
        step.en = step.en.trimmingCharacters(in: .whitespacesAndNewlines)
        if step.source == nil { step.source = step.zh.isEmpty ? "typed-en" : "typed-zh" }
        change { guide in
            if let i = guide.steps.firstIndex(where: { $0.id == stepID }) { guide.steps[i] = step } else { guide.steps.append(step) }
        }
        path.removeLast()
    }

    private func change(_ edit: (inout Guide) -> Void) {
        guard var guide = guides.guide(guideID) else { return }
        edit(&guide)
        guides.save(guide)
    }
}

// MARK: - One photo: its arrow, or delete it

enum PhotoEditResult {
    case keep(GuidePhoto)
    case delete
    case cancel
}

/// Mockups W, W3, W2: tap the photo to place the arrow, drag to move it, twist with two fingers to turn it.
/// + Add arrow / − Remove arrow and 🗑 Delete this photo are separate small plain rows (never red); delete asks first.
struct GuidePhotoEditView: View {
    let number: Int
    @State var photo: GuidePhoto
    let finish: (PhotoEditResult) -> Void
    @State private var deleting = false
    @State private var startAngle: Double?

    var body: some View {
        VStack(spacing: D.Space.gap) {
            GuideTopBar(title: "Edit photo \(number)") { finish(.cancel) }
            ScrollView {
                VStack(spacing: 0) {
                    Text(photo.arrow == nil ? "Tap the photo to place the arrow." : "Tap or drag to move the arrow. Twist with two fingers to turn it.")
                        .font(.footnote).foregroundStyle(D.quietInk)
                        .frame(maxWidth: .infinity, alignment: .leading)
                        .padding(.bottom, D.Space.gap)
                    GuidePhotoView(photo: photo, pulsing: true, placing: { point in
                        photo.arrow = GuideArrow(x: point.x, y: point.y, angle: photo.arrow?.angle ?? GuideArrow.defaultAngle).clamped()
                    }, turning: { angle, ended in
                        guard var arrow = photo.arrow else { return }
                        let start = startAngle ?? arrow.angle
                        if startAngle == nil { startAngle = start }
                        arrow.angle = start + angle.radians
                        photo.arrow = arrow
                        if ended { startAngle = nil }
                    })
                    .padding(.bottom, D.Space.gap)
                    Divider()
                    QuietRow(icon: photo.arrow == nil ? "plus" : "minus", title: photo.arrow == nil ? "Add arrow" : "Remove arrow", tint: Color.jade) {
                        photo.arrow = photo.arrow == nil ? GuideArrow(x: 0.5, y: 0.5) : nil
                    }
                    .padding(.vertical, D.Space.inline)
                    Divider()
                    QuietRow(icon: "trash", title: "Delete this photo") { deleting = true }
                        .padding(.vertical, D.Space.inline)
                    Divider()
                }
                .padding(.horizontal, D.Space.edge)
            }
            HStack(spacing: D.Space.gap) {
                DouDouButton(variant: .plain, title: "Cancel", minHeight: D.Tap.button) { finish(.cancel) }
                DouDouButton(variant: .solid, title: "Done", minHeight: D.Tap.button) { finish(.keep(photo)) }
            }
            .padding(.horizontal, D.Space.edge)
            .padding(.bottom, D.Space.gap)
        }
        .background(GuideBackground())
        .toolbar(.hidden, for: .navigationBar)
        .alert("Delete this photo?", isPresented: $deleting) {
            Button("No", role: .cancel) {}
            Button("Yes") { finish(.delete) }
        } message: {
            Text("删除这张相片，啱唔啱？")
        }
    }
}

// MARK: - A new guide

/// Mockup AL: a name, trigger words and the steps' words. Photos are added afterwards, one step at a time.
struct NewGuideView: View {
    @ObservedObject var guides: GuideStore
    @Binding var path: [GuidePage]
    @State private var name = ""
    @State private var words: [String] = []
    @State private var lines: [String] = [""]

    private var ready: Bool { !name.trimmingCharacters(in: .whitespaces).isEmpty || !words.isEmpty }

    var body: some View {
        VStack(spacing: 0) {
            GuideTopBar(title: "New guide") { path.removeLast() }
            Form {
                Section("Name") {
                    TextField("Washer", text: $name).accessibilityIdentifier("guideName")
                }
                Section {
                    WordChips(words: $words)
                } header: {
                    Text("Trigger words (say any to open it)")
                } footer: {
                    Text("Example: 洗衣机点用 · washer how to")
                }
                Section {
                    ForEach(lines.indices, id: \.self) { i in
                        HStack(alignment: .firstTextBaseline) {
                            Text("\(i + 1)").foregroundStyle(Color.ink).monospacedDigit()
                            TextField(i == 0 ? "把衣服放进洗衣机" : "Step \(i + 1)", text: $lines[i], axis: .vertical)
                                .accessibilityIdentifier("guideStep\(i)")
                        }
                    }
                    QuietRow(icon: "plus", title: "Add step", tint: Color.jade) { lines.append("") }
                } header: {
                    Text("Steps")
                } footer: {
                    Text("Chinese or English. Add photos and arrows after saving.")
                }
            }
            .guideEditorStyle()
            HStack(spacing: D.Space.gap) {
                DouDouButton(variant: .plain, title: "Cancel", minHeight: D.Tap.button) { path.removeLast() }
                DouDouButton(variant: .solid, title: "Save", minHeight: D.Tap.button, action: save)
                    .accessibilityIdentifier("guideSave")
                    .disabled(!ready)
                    .opacity(ready ? 1 : D.disabled)
            }
            .padding(.horizontal, D.Space.edge)
            .padding(.bottom, D.Space.gap)
        }
        .background(GuideBackground())
        .toolbar(.hidden, for: .navigationBar)
    }

    private func save() {
        var guide = Guide()
        guide.name = name.trimmingCharacters(in: .whitespacesAndNewlines)
        guide.keywords = words
        if guide.name.isEmpty { guide.name = words.first ?? "" }
        guide.steps = lines.map { $0.trimmingCharacters(in: .whitespacesAndNewlines) }.filter { !$0.isEmpty }.map { line in
            line.hasChinese ? GuideStep(zh: line.simplified, source: "typed-zh", original: line) : GuideStep(en: line, source: "typed-en", original: line)
        }
        guides.save(guide)
        path = [.read(guide.id), .edit(guide.id)]          // Back from edit mode lands on the guide
    }
}

/// The iPhone's own camera screen, for one photo.
struct CameraPicker: UIViewControllerRepresentable {
    let done: (UIImage?) -> Void

    func makeUIViewController(context: Context) -> UIImagePickerController {
        let picker = UIImagePickerController()
        picker.sourceType = .camera
        picker.delegate = context.coordinator
        return picker
    }

    func updateUIViewController(_ controller: UIImagePickerController, context: Context) {}

    func makeCoordinator() -> Coordinator { Coordinator(done: done) }

    final class Coordinator: NSObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
        let done: (UIImage?) -> Void
        init(done: @escaping (UIImage?) -> Void) { self.done = done }
        func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) {
            done(info[.originalImage] as? UIImage)
        }
        func imagePickerControllerDidCancel(_ picker: UIImagePickerController) { done(nil) }
    }
}
