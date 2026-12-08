import UIKit
import Vision
import ImageIO

enum PlannerMedia {
    static func process(_ data: Data, mode: String) throws -> String {
        let maxPixels: Int
        switch mode {
        case "pug": maxPixels = 768
        case "vaccine", "food": maxPixels = 1024
        default: maxPixels = 4096
        }
        guard let src = CGImageSourceCreateWithData(data as CFData, nil),
              let cg = CGImageSourceCreateThumbnailAtIndex(src,0,[
                kCGImageSourceCreateThumbnailFromImageAlways:true,
                kCGImageSourceCreateThumbnailWithTransform:true,
                kCGImageSourceThumbnailMaxPixelSize:maxPixels
              ] as CFDictionary) else { throw CocoaError(.fileReadCorruptFile) }
        if mode == "vaccine" || mode == "pug" {
            let image = UIImage(cgImage: cg)
            for quality: CGFloat in [0.8, 0.6, 0.4, 0.25, 0.1] {
                if let jpeg = image.jpegData(compressionQuality: quality), jpeg.count <= 230 * 1024 {
                    return jpeg.base64EncodedString()
                }
            }
            throw CocoaError(.fileWriteUnknown)
        }
        if mode == "food" {
            let request = VNClassifyImageRequest()
            try VNImageRequestHandler(cgImage: cg).perform([request])
            let labels = (request.results ?? []).prefix(35).map(\.identifier).joined(separator: "\n")
            let text = (try? recognizeText(cg)) ?? ""
            let result = try JSONSerialization.data(withJSONObject: ["labels": labels, "text": text])
            return String(decoding: result, as: UTF8.self)
        }
        return try recognizeText(cg, groupRows: mode == "reminderBatch")
    }

    private static func recognizeText(_ cg: CGImage, groupRows: Bool = false) throws -> String {
        let request = VNRecognizeTextRequest()
        request.recognitionLevel = .accurate
        request.usesLanguageCorrection = true
        request.automaticallyDetectsLanguage = true
        try VNImageRequestHandler(cgImage:cg).perform([request])
        let observations = request.results ?? []
        let lines = groupRows ? orderedRows(observations) : observations.compactMap { $0.topCandidates(1).first?.string }
        guard !lines.isEmpty else { throw NSError(domain:"PugPlanner",code:1,userInfo:[NSLocalizedDescriptionKey:"Não foi encontrado texto legível. Experimenta uma fotografia mais nítida."]) }
        return String(lines.joined(separator:"\n").prefix(16000))
    }

    private struct TextCell {
        let text: String
        let frame: CGRect
    }

    private static func orderedRows(_ observations: [VNRecognizedTextObservation]) -> [String] {
        let cells = observations.compactMap { observation -> TextCell? in
            guard let text = observation.topCandidates(1).first?.string else { return nil }
            return TextCell(text: text, frame: observation.boundingBox)
        }.sorted { $0.frame.midY > $1.frame.midY }
        var rows: [[TextCell]] = []
        for cell in cells {
            if let first = rows.last?.first,
               abs(first.frame.midY - cell.frame.midY) <= min(first.frame.height, cell.frame.height) * 0.55 {
                rows[rows.count - 1].append(cell)
            } else {
                rows.append([cell])
            }
        }
        return rows.map { row in
            row.sorted { $0.frame.minX < $1.frame.minX }.map(\.text).joined(separator: " | ")
        }
    }
}
