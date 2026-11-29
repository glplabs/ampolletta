// Il simbolo e l'icona di Ampolletta, nella famiglia di Guardiano, Astrolabio, Ottante e Isolario:
// quadrato arrotondato chiaro con sfumatura e un cerchio sabbia dorata con il simbolo bianco.
import AppKit

enum Proposta: String, CaseIterable {
    case campana = "A", lancetta = "B", livello = "C", rintocco = "D"
}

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
    case .campana:
        campana(NSPoint(x: c.x, y: c.y + u * 0.04), h: u * 0.84)
    case .rintocco:
        // la campana che suona: l'avviso al 90%
        campana(NSPoint(x: c.x, y: c.y + u * 0.02), h: u * 0.66)
        for (k, r) in [(1.0, u * 0.36), (1.0, u * 0.48)].enumerated().map({ ($0.element.0, $0.element.1) }) {
            _ = k
            for verso in [1.0, -1.0] {
                let o = NSBezierPath()
                let centro = NSPoint(x: c.x, y: c.y + u * 0.08)
                let a0: CGFloat = verso > 0 ? -25 : 155, a1: CGFloat = verso > 0 ? 25 : 205
                o.appendArc(withCenter: centro, radius: r, startAngle: a0, endAngle: a1)
                o.lineWidth = tratto * 0.75; o.lineCapStyle = .round; o.stroke()
            }
        }
    case .lancetta:
        // un quadrante da bordo: l'arco usato pieno, la lancetta che indica
        let centro = NSPoint(x: c.x, y: c.y - u * 0.14), r = u * 0.42
        let fondo = NSBezierPath(); fondo.appendArc(withCenter: centro, radius: r, startAngle: 180, endAngle: 0, clockwise: true)
        fondo.lineWidth = tratto * 1.2; fondo.lineCapStyle = .round
        colore.withAlphaComponent(0.4).setStroke(); fondo.stroke(); colore.setStroke()
        let usato = NSBezierPath(); usato.appendArc(withCenter: centro, radius: r, startAngle: 180, endAngle: 60, clockwise: true)
        usato.lineWidth = tratto * 1.2; usato.lineCapStyle = .round; usato.stroke()
        let ago = NSBezierPath(); ago.move(to: centro)
        ago.line(to: NSPoint(x: centro.x + cos(.pi / 3) * r * 0.72, y: centro.y + sin(.pi / 3) * r * 0.72))
        ago.lineWidth = tratto * 1.1; ago.lineCapStyle = .round; ago.stroke()
        let perno = tratto * 1.3
        NSBezierPath(ovalIn: NSRect(x: centro.x - perno, y: centro.y - perno, width: 2 * perno, height: 2 * perno)).fill()
    case .livello:
        // una riserva tonda piena per metà, con la superficie mossa
        let r = u * 0.42
        let cerchio = NSBezierPath(ovalIn: NSRect(x: c.x - r, y: c.y - r, width: 2 * r, height: 2 * r))
        cerchio.lineWidth = tratto; cerchio.stroke()
        NSGraphicsContext.saveGraphicsState()
        NSBezierPath(ovalIn: NSRect(x: c.x - r + tratto, y: c.y - r + tratto, width: 2 * (r - tratto), height: 2 * (r - tratto))).addClip()
        let pelo = c.y - u * 0.04, onda = u * 0.05
        let liquido = NSBezierPath(); liquido.move(to: NSPoint(x: c.x - r, y: c.y - r)); liquido.line(to: NSPoint(x: c.x - r, y: pelo))
        liquido.curve(to: NSPoint(x: c.x, y: pelo), controlPoint1: NSPoint(x: c.x - r * 0.66, y: pelo + onda), controlPoint2: NSPoint(x: c.x - r * 0.33, y: pelo + onda))
        liquido.curve(to: NSPoint(x: c.x + r, y: pelo), controlPoint1: NSPoint(x: c.x + r * 0.33, y: pelo - onda), controlPoint2: NSPoint(x: c.x + r * 0.66, y: pelo - onda))
        liquido.line(to: NSPoint(x: c.x + r, y: c.y - r)); liquido.close(); liquido.fill()
        NSGraphicsContext.restoreGraphicsState()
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
