// Atribución de fuente para WhatsApp: el visitante que llega de un anuncio
// trae ?gclid= (Google) o utm_source; lo guardamos y los botones de WhatsApp
// añaden una marca invisible con la fuente (ver invisible()).
const KEY = 'dsp_traffic_source'
const GCLID_KEY = 'dsp_gclid'

export function captureTrafficSource() {
  try {
    const p = new URLSearchParams(window.location.search)
    const g = p.get('gclid') || p.get('gbraid') || p.get('wbraid')
    if (g) sessionStorage.setItem(GCLID_KEY, g.slice(0, 120))
    if (g || p.get('gad_source') || p.get('utm_source') === 'google') {
      sessionStorage.setItem(KEY, 'google')
    } else if (p.get('utm_source')) {
      sessionStorage.setItem(KEY, p.get('utm_source').slice(0, 24))
    }
  } catch {
    // sessionStorage bloqueado (incógnito viejo): sin atribución, sin romper nada
  }
}

// Marca INVISIBLE (18-dic-2026, Cris TG 13301): la fuente va codificada en
// caracteres de ancho cero (U+200B = 0, U+200C = 1, entre U+2063). El cliente no
// ve nada; la app HTM la decodifica ("h1:google"). Probado: WhatsApp la entrega intacta.
function invisible(s) {
  let z = ''
  for (const ch of s) z += ch.charCodeAt(0).toString(2).padStart(8, '0').replace(/0/g, '\u200b').replace(/1/g, '\u200c')
  return '\u2063' + z + '\u2063'
}

export function waSourceSuffix() {
  try {
    const src = sessionStorage.getItem(KEY)
    if (!src) return ''
    return invisible('h1:' + src.toLowerCase())
  } catch { /* ídem */ }
  return ''
}

export function waUrl(baseText) {
  return `https://wa.me/527716242330?text=${encodeURIComponent(baseText + waSourceSuffix())}`
}
