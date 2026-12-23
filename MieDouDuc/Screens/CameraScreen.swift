import AVFoundation
import PhotosUI
import SwiftUI
import Translation
import UIKit
import WebKit

/// Apple's camera with one big button and no questions afterwards.
@MainActor
final class CameraEye: NSObject, ObservableObject, UIImagePickerControllerDelegate, UINavigationControllerDelegate {
    @Published var busy = false
    var taken: ((UIImage) -> Void)?

    lazy var picker: UIImagePickerController = {
        let camera = UIImagePickerController()
        camera.sourceType = .camera
        camera.cameraCaptureMode = .photo
        camera.showsCameraControls = false
        camera.cameraFlashMode = .auto
        camera.delegate = self
        return camera
    }()

    func take() {
        guard !busy else { return }
        busy = true
        picker.takePicture()
        Task {                          // never stuck
            try? await Task.sleep(for: .seconds(6))
            busy = false
        }
    }

    func imagePickerController(_ picker: UIImagePickerController, didFinishPickingMediaWithInfo info: [UIImagePickerController.InfoKey: Any]) {
        guard let picture = info[.originalImage] as? UIImage else { busy = false; return }
        taken?(picture)
    }
}

struct CameraPicture: UIViewControllerRepresentable {
    let eye: CameraEye
    func makeUIViewController(context: Context) -> UIImagePickerController { eye.picker }
    func updateUIViewController(_ picker: UIImagePickerController, context: Context) {}
}

struct CameraScreen: View {
    let done: (UIImage?) -> Void
    @EnvironmentObject private var store: Store
    @StateObject private var eye = CameraEye()
    @State private var chosen: PhotosPickerItem?
    @State private var allowed = AVCaptureDevice.authorizationStatus(for: .video) == .authorized

    private var ready: Bool { allowed && UIImagePickerController.isSourceTypeAvailable(.camera) }

    var body: some View {
        VStack(spacing: D.Space.inset) {
            HStack {
                Button { done(nil) } label: {
                    HStack(spacing: D.Space.inline) {
                        Image(systemName: "chevron.left").sized(D.Text.body, .bold)
                        Text("Back").sized(D.Text.body, .semibold)
                    }
                    .frame(minWidth: 72, minHeight: D.Tap.min, alignment: .leading)
                    .contentShape(Rectangle())
                }
                Spacer()
                PhotosPicker(selection: $chosen, matching: .images) {
                    Text("从相册选").sized(D.Text.body, .semibold).foregroundStyle(Color.jade).frame(minHeight: D.Tap.min).contentShape(Rectangle())
                }
            }
            .buttonStyle(.plain)
            VStack(spacing: 0) {
                Text("把字拍清楚").sized(D.Text.talk, .semibold)
                Text("菜单、成分、招牌都可以").sized(D.Text.body)
                if store.showEnglish { Text("Menus, ingredients, signs").sized(D.Text.small) }
            }
            ZStack {
                RoundedRectangle(cornerRadius: D.Radius.box).fill(Color.ink)
                if ready {
                    CameraPicture(eye: eye)
                } else {
                    Text("现在开不了镜头。请再试一次，或者从相册选。").sized(D.Text.body, .semibold).foregroundStyle(.white).multilineTextAlignment(.center).padding(D.Space.section)
                }
            }
            .aspectRatio(3.0 / 4.0, contentMode: .fit)
            .clipShape(RoundedRectangle(cornerRadius: D.Radius.box))
            Spacer(minLength: 0)
            Button { eye.take() } label: {
                HStack(spacing: D.Space.inset) {
                    Image(systemName: "camera.fill")
                        .sized(D.Icon.large, .medium)
                    VStack(spacing: 0) {
                        Text(eye.busy ? "等一等…" : "拍照").sized(D.Text.talk, .semibold)
                        if store.showEnglish { Text("Take the picture").sized(D.Text.small) }
                    }
                }
                .foregroundStyle(.white)
                .frame(maxWidth: .infinity, minHeight: D.Tap.talk)          // big, but never bigger than the talk button
                .background { SolidBackground(shape: RoundedRectangle(cornerRadius: D.Radius.box)) }          // a solid button: red is only for the talk button
                .contentShape(RoundedRectangle(cornerRadius: D.Radius.box))
                .opacity(ready ? 1 : D.disabled)
            }
            .buttonStyle(.plain)
            .disabled(!ready)
            .padding(.bottom, D.Space.inset)
        }
        .padding(.horizontal, D.Space.edge)
        .foregroundStyle(Color.ink)
        .background { CloudSky() }
        .task {
            eye.taken = { done($0) }
            if !allowed { allowed = await AVCaptureDevice.requestAccess(for: .video) }
        }
        .onChange(of: chosen) { _, item in
            guard let item else { return }
            Task {
                let data = try? await item.loadTransferable(type: Data.self)
                if let picture = data.flatMap({ UIImage(data: $0) }) { done(picture) } else { chosen = nil }
            }
        }
    }
}
