// Il simbolo e l'icona di Ampolletta, nella famiglia di Guardiano, Astrolabio, Ottante e Isolario:
// quadrato arrotondato chiaro con sfumatura e un cerchio sabbia dorata con il simbolo bianco.
import AppKit

enum Proposta: String, CaseIterable {
    case onda = "A", mucchio = "B", granelli = "C", sopra = "D"
}

/// Il simbolo scelto da Gian Luca il 29/11/2026: mezza ampolla con i granelli che cadono (proposta C).
let simboloScelto = Proposta.granelli

/// La sabbia dorata di Ampolletta (scelta da Gian Luca il 29/11/2026).
let sabbia = NSColor(srgbRed: 0xC0 / 255, green: 0x8F / 255, blue: 0x2E / 255, alpha: 1)

/// Sagoma della clessidra (due ampolle) centrata in c, alta h.
func ampolle(_ c: NSPoint, h: CGFloat) -> NSBezierPath {
    let w = h * 0.62, collo = h * 0.07
    let p = NSBezierPath()
    p.move(to: NSPoint(x: c.x - w / 2, y: c.y + h / 2))
    p.line(to: NSPoint(x: c.x + w / 2, y: c.y + h / 2))
    p.curve(to: NSPoint(x: c.x + collo, y: c.y), controlPoint1: NSPoint(x: c.x + w / 2, y: c.y + h * 0.18), controlPoint2: NSPoint(x: c.x + collo, y: c.y + h * 0.1))
    p.curve(to: NSPoint(x: c.x + w / 2, y: c.y - h / 2), controlPoint1: NSPoint(x: c.x + collo, y: c.y - h * 0.1), controlPoint2: NSPoint(x: c.x + w / 2, y: c.y - h * 0.18))
    p.line(to: NSPoint(x: c.x - w / 2, y: c.y - h / 2))
    p.curve(to: NSPoint(x: c.x - collo, y: c.y), controlPoint1: NSPoint(x: c.x - w / 2, y: c.y - h * 0.18), controlPoint2: NSPoint(x: c.x - collo, y: c.y - h * 0.1))
    p.curve(to: NSPoint(x: c.x - w / 2, y: c.y + h / 2), controlPoint1: NSPoint(x: c.x - collo, y: c.y + h * 0.1), controlPoint2: NSPoint(x: c.x - w / 2, y: c.y + h * 0.18))
    p.close()
    return p
}

/// La clessidra a contorno, con le due assi e la sabbia: in un quadrato di lato u.
func clessidra(_ c: NSPoint, h: CGFloat, tratto: CGFloat, pieno: Bool) {
    let vetro = ampolle(c, h: h * 0.82)
    vetro.lineWidth = tratto; vetro.lineJoinStyle = .round
    if pieno { vetro.fill() } else { vetro.stroke() }
    let w = h * 0.7
    for y in [c.y + h / 2 - tratto / 2, c.y - h / 2 + tratto / 2] {
        let asse = NSBezierPath(roundedRect: NSRect(x: c.x - w / 2, y: y - tratto * 0.75, width: w, height: tratto * 1.5), xRadius: tratto * 0.6, yRadius: tratto * 0.6)
        asse.fill()
    }
    if pieno { return }
    // sabbia: un mucchietto in basso e un po' in alto
    let basso = NSBezierPath()
    basso.move(to: NSPoint(x: c.x - h * 0.22, y: c.y - h * 0.38))
    basso.curve(to: NSPoint(x: c.x + h * 0.22, y: c.y - h * 0.38), controlPoint1: NSPoint(x: c.x - h * 0.08, y: c.y - h * 0.18), controlPoint2: NSPoint(x: c.x + h * 0.08, y: c.y - h * 0.18))
    basso.close(); basso.fill()
    let alto = NSBezierPath()
    alto.move(to: NSPoint(x: c.x - h * 0.15, y: c.y + h * 0.2))
    alto.line(to: NSPoint(x: c.x + h * 0.15, y: c.y + h * 0.2))
    alto.line(to: NSPoint(x: c.x, y: c.y + h * 0.04))
    alto.close(); alto.fill()
    let filo = NSBezierPath(); filo.move(to: NSPoint(x: c.x, y: c.y + h * 0.04)); filo.line(to: NSPoint(x: c.x, y: c.y - h * 0.24))
    filo.lineWidth = tratto * 0.45; filo.stroke()
}

/// Disegna il simbolo in un quadrato di lato u, con il colore dato. Origine in basso a sinistra.
func disegnaSimbolo(_ p: Proposta, lato u: CGFloat, colore: NSColor) {
    colore.setFill(); colore.setStroke()
    let tratto = max(1.3, u * 0.075)
    let c = NSPoint(x: u / 2, y: u / 2)
    switch p {
    case .onda:
        mezzaAmpolla(c, u: u, tratto: tratto, forma: .onda)
    case .mucchio:
        mezzaAmpolla(c, u: u, tratto: tratto, forma: .mucchio)
    case .granelli:
        mezzaAmpolla(c, u: u, tratto: tratto, forma: .granelli)
    case .sopra:
        // la C in sospeso, per confronto
        livello(c, r: u * 0.42, tratto: tratto)
    }
}

enum Sabbia { case onda, mucchio, granelli, vuota }

/// Metà ampolletta: l'ampolla tonda col collo in alto, la sabbia che scende e si posa.
func mezzaAmpolla(_ c: NSPoint, u: CGFloat, tratto: CGFloat, forma: Sabbia) {
    let r = u * 0.4, centro = NSPoint(x: c.x, y: c.y - u * 0.05)
    let collo = u * 0.055, cima = centro.y + r + u * 0.07
    // contorno: il cerchio della C, aperto in alto con un collo cortissimo
    let a = asin(collo / r) * 180 / .pi
    let attacco = centro.y + sqrt(r * r - collo * collo)
    let vita = attacco + u * 0.07
    let vetro = NSBezierPath()
    vetro.appendArc(withCenter: centro, radius: r, startAngle: 90 - a, endAngle: 90 + a, clockwise: true)
    vetro.line(to: NSPoint(x: c.x - collo, y: vita))
    let v2 = NSBezierPath(); v2.move(to: NSPoint(x: c.x + collo, y: attacco)); v2.line(to: NSPoint(x: c.x + collo, y: vita))
    for v in [vetro, v2] { v.lineWidth = tratto; v.lineCapStyle = .round; v.lineJoinStyle = .round; v.stroke() }
    // sabbia dentro
    NSGraphicsContext.saveGraphicsState()
    let dentro = NSBezierPath(ovalIn: NSRect(x: centro.x - r + tratto * 0.5, y: centro.y - r + tratto * 0.5, width: 2 * (r - tratto * 0.5), height: 2 * (r - tratto * 0.5)))
    dentro.addClip()
    var pelo = centro.y - r * 0.15
    switch forma {
    case .onda, .granelli:
        onda(centro, larghezza: r, pelo: pelo, fondo: centro.y - r, ampiezza: r * 0.12).fill()
    case .mucchio:
        pelo = centro.y + r * 0.05
        let m = NSBezierPath(); m.move(to: NSPoint(x: centro.x - r, y: centro.y - r * 0.45))
        m.curve(to: NSPoint(x: centro.x, y: pelo), controlPoint1: NSPoint(x: centro.x - r * 0.5, y: centro.y - r * 0.3), controlPoint2: NSPoint(x: centro.x - r * 0.25, y: pelo))
        m.curve(to: NSPoint(x: centro.x + r, y: centro.y - r * 0.45), controlPoint1: NSPoint(x: centro.x + r * 0.25, y: pelo), controlPoint2: NSPoint(x: centro.x + r * 0.5, y: centro.y - r * 0.3))
        m.line(to: NSPoint(x: centro.x + r, y: centro.y - r)); m.line(to: NSPoint(x: centro.x - r, y: centro.y - r)); m.close(); m.fill()
    case .vuota:
        // poca sabbia rimasta (disegnata capovolta: finisce in alto)
        onda(centro, larghezza: r, pelo: centro.y - r * 0.55, fondo: centro.y - r, ampiezza: r * 0.1).fill()
    }
    NSGraphicsContext.restoreGraphicsState()
    // la sabbia che scende dal collo
    switch forma {
    case .granelli:
        let g = tratto * 0.55
        var y = cima
        while y > pelo + g * 2 {
            NSBezierPath(ovalIn: NSRect(x: c.x - g, y: y - g, width: 2 * g, height: 2 * g)).fill()
            y -= g * 3.6
        }
    case .vuota:
        let f = NSBezierPath(); f.move(to: NSPoint(x: c.x, y: centro.y - r * 0.55)); f.line(to: NSPoint(x: c.x, y: cima + tratto * 1.6))
        f.lineWidth = tratto * 0.5; f.lineCapStyle = .round; f.stroke()
    default:
        let f = NSBezierPath(); f.move(to: NSPoint(x: c.x, y: cima + u * 0.02)); f.line(to: NSPoint(x: c.x, y: pelo))
        f.lineWidth = tratto * 0.5; f.stroke()
    }
}

/// Riserva tonda piena per metà, con la superficie mossa.
func livello(_ c: NSPoint, r: CGFloat, tratto: CGFloat) {
    let cerchio = NSBezierPath(ovalIn: NSRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r))
    cerchio.lineWidth = tratto; cerchio.stroke()
    NSGraphicsContext.saveGraphicsState()
    NSBezierPath(ovalIn: NSRect(x: c.x - r + tratto, y: c.y - r + tratto, width: 2 * (r - tratto), height: 2 * (r - tratto))).addClip()
    onda(c, larghezza: r, pelo: c.y - r * 0.1, fondo: c.y - r, ampiezza: r * 0.12).fill()
    NSGraphicsContext.restoreGraphicsState()
}

/// Un'area piena sotto una linea a onda, da c.x - larghezza a c.x + larghezza.
func onda(_ c: NSPoint, larghezza r: CGFloat, pelo: CGFloat, fondo: CGFloat, ampiezza a: CGFloat) -> NSBezierPath {
    let l = NSBezierPath(); l.move(to: NSPoint(x: c.x - r, y: fondo)); l.line(to: NSPoint(x: c.x - r, y: pelo))
    l.curve(to: NSPoint(x: c.x, y: pelo), controlPoint1: NSPoint(x: c.x - r * 0.66, y: pelo + a), controlPoint2: NSPoint(x: c.x - r * 0.33, y: pelo + a))
    l.curve(to: NSPoint(x: c.x + r, y: pelo), controlPoint1: NSPoint(x: c.x + r * 0.33, y: pelo - a), controlPoint2: NSPoint(x: c.x + r * 0.66, y: pelo - a))
    l.line(to: NSPoint(x: c.x + r, y: fondo)); l.close()
    return l
}

/// Ampolletta: due ampolle a goccia unite al collo, assi sopra e sotto, colonnine facoltative.
func bordo(_ c: NSPoint, u: CGFloat, tratto: CGFloat, colonne: Bool, sabbiaGiu: CGFloat) {
    let h = u * 0.74, w = u * (colonne ? 0.44 : 0.52), collo = u * 0.035
    let alto = c.y + h / 2, basso = c.y - h / 2
    let vetro = NSBezierPath()
    vetro.move(to: NSPoint(x: c.x - collo, y: c.y))
    vetro.curve(to: NSPoint(x: c.x, y: alto), controlPoint1: NSPoint(x: c.x - w * 0.62, y: c.y + h * 0.1), controlPoint2: NSPoint(x: c.x - w * 0.62, y: alto))
    vetro.curve(to: NSPoint(x: c.x + collo, y: c.y), controlPoint1: NSPoint(x: c.x + w * 0.62, y: alto), controlPoint2: NSPoint(x: c.x + w * 0.62, y: c.y + h * 0.1))
    vetro.curve(to: NSPoint(x: c.x, y: basso), controlPoint1: NSPoint(x: c.x + w * 0.62, y: c.y - h * 0.1), controlPoint2: NSPoint(x: c.x + w * 0.62, y: basso))
    vetro.curve(to: NSPoint(x: c.x - collo, y: c.y), controlPoint1: NSPoint(x: c.x - w * 0.62, y: basso), controlPoint2: NSPoint(x: c.x - w * 0.62, y: c.y - h * 0.1))
    vetro.close()
    vetro.lineWidth = tratto; vetro.lineJoinStyle = .round; vetro.stroke()
    // sabbia in basso, a onda, dentro il vetro
    NSGraphicsContext.saveGraphicsState()
    vetro.addClip()
    onda(c, larghezza: w, pelo: basso + (c.y - basso) * sabbiaGiu, fondo: basso, ampiezza: h * 0.04).fill()
    NSGraphicsContext.restoreGraphicsState()
    // assi
    let larghe = colonne ? u * 0.78 : u * 0.6
    for y in [alto + tratto * 0.9, basso - tratto * 0.9] {
        NSBezierPath(roundedRect: NSRect(x: c.x - larghe / 2, y: y - tratto * 0.8, width: larghe, height: tratto * 1.6), xRadius: tratto * 0.7, yRadius: tratto * 0.7).fill()
    }
    if colonne {
        for x in [c.x - larghe / 2 + tratto * 0.9, c.x + larghe / 2 - tratto * 0.9] {
            let col = NSBezierPath(); col.move(to: NSPoint(x: x, y: alto)); col.line(to: NSPoint(x: x, y: basso))
            col.lineWidth = tratto * 0.85; col.stroke()
        }
    }
}

/// La campana di bordo, piena, centrata in c e alta h.
func campana(_ c: NSPoint, h: CGFloat) {
    let w = h * 0.86, top = c.y + h * 0.36, bordo = c.y - h * 0.26
    let b = NSBezierPath()
    b.move(to: NSPoint(x: c.x - w / 2, y: bordo))
    b.curve(to: NSPoint(x: c.x - w * 0.3, y: c.y + h * 0.05), controlPoint1: NSPoint(x: c.x - w * 0.38, y: bordo + h * 0.06), controlPoint2: NSPoint(x: c.x - w * 0.3, y: c.y - h * 0.08))
    b.curve(to: NSPoint(x: c.x, y: top), controlPoint1: NSPoint(x: c.x - w * 0.3, y: top - h * 0.02), controlPoint2: NSPoint(x: c.x - w * 0.18, y: top))
    b.curve(to: NSPoint(x: c.x + w * 0.3, y: c.y + h * 0.05), controlPoint1: NSPoint(x: c.x + w * 0.18, y: top), controlPoint2: NSPoint(x: c.x + w * 0.3, y: top - h * 0.02))
    b.curve(to: NSPoint(x: c.x + w / 2, y: bordo), controlPoint1: NSPoint(x: c.x + w * 0.3, y: c.y - h * 0.08), controlPoint2: NSPoint(x: c.x + w * 0.38, y: bordo + h * 0.06))
    b.close(); b.fill()
    let labbro = NSBezierPath(roundedRect: NSRect(x: c.x - w * 0.54, y: bordo - h * 0.07, width: w * 1.08, height: h * 0.09), xRadius: h * 0.04, yRadius: h * 0.04)
    labbro.fill()
    let r = h * 0.075
    NSBezierPath(ovalIn: NSRect(x: c.x - r, y: bordo - h * 0.07 - r * 1.6, width: 2 * r, height: 2 * r)).fill()
    let anello = NSBezierPath(); anello.appendArc(withCenter: NSPoint(x: c.x, y: top + h * 0.06), radius: h * 0.07, startAngle: 0, endAngle: 360)
    anello.lineWidth = h * 0.05; anello.stroke()
}

func bitmapSimbolo(_ p: Proposta, pixel lato: Int, colore: NSColor) -> NSBitmapImageRep {
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lato, pixelsHigh: lato, bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    disegnaSimbolo(p, lato: CGFloat(lato), colore: colore)
    NSGraphicsContext.restoreGraphicsState()
    return rep
}

/// L'icona, come quelle dei quattro tool.
func disegnaIcona(_ p: Proposta, lato: Int) -> NSBitmapImageRep {
    let s = CGFloat(lato)
    let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: lato, pixelsHigh: lato, bitsPerSample: 8, samplesPerPixel: 4,
                               hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
    let m = s * 0.1
    let forma = NSBezierPath(roundedRect: NSRect(x: m, y: m, width: s - 2 * m, height: s - 2 * m), xRadius: s * 0.18, yRadius: s * 0.18)
    NSGradient(starting: NSColor(srgbRed: 0.995, green: 0.985, blue: 0.96, alpha: 1),
               ending: NSColor(srgbRed: 0.97, green: 0.92, blue: 0.82, alpha: 1))?.draw(in: forma, angle: -90)
    NSColor(calibratedWhite: 0, alpha: 0.08).setStroke()
    forma.lineWidth = max(1, s * 0.006); forma.stroke()
    let r = s * 0.24
    sabbia.setFill()
    NSBezierPath(ovalIn: NSRect(x: s / 2 - r, y: s / 2 - r, width: 2 * r, height: 2 * r)).fill()
    let q = s * 0.3
    let simbolo = bitmapSimbolo(p, pixel: max(8, Int(q)), colore: .white)
    NSImage(cgImage: simbolo.cgImage!, size: .zero).draw(in: NSRect(x: s / 2 - q / 2, y: s / 2 - q / 2, width: q, height: q))
    NSGraphicsContext.restoreGraphicsState()
    return rep
}
