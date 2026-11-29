// Disegna l'icona di Ampolletta: la mezza ampolla con i granelli (proposta C, scelta da Gian Luca il 29/11/2026),
// bianca in un cerchio sabbia dorata, nella famiglia di Guardiano, Astrolabio, Ottante e Isolario.
// Uso: bin/crea-icona
import AppKit

let uscita = CommandLine.arguments[1]
for lato in [1024, 512, 256] {
    let d = disegnaIcona(simboloScelto, lato: lato).representation(using: .png, properties: [:])
    FileManager.default.createFile(atPath: "\(uscita)/ampolletta-\(lato).png", contents: d)
}
print("icone scritte in \(uscita)")
