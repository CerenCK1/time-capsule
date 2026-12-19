// Turkish display names for API values. Source: docs/veritabani-ve-api.md and docs/mimari.md.

export const STATE_LABELS = {
  active: 'Açık',
  locked: 'Kilitli',
  ready: 'Hazır',
  analyzing: 'Analiz ediliyor',
  completed: 'Tamamlandı',
  failed: 'Analiz tamamlanamadı',
  missed: 'Kaçırıldı',
}

export const CAPSULE_STATUS_LABELS = {
  draft: 'Taslak',
  published: 'Yayında',
}

export const CRITERION_LABELS = {
  kavramsal_bilgi: 'Kavramsal bilgi',
  neden_sonuc: 'Neden-sonuç ilişkisi',
  terim_kullanimi: 'Terim kullanımı',
  aciklama_yeterliligi: 'Açıklama yeterliliği',
}

export const CONCEPT_STATUS_LABELS = {
  dogru: 'Doğru',
  kismi: 'Kısmi',
  hatali: 'Hatalı',
}

export const CHANGE_LABELS = {
  yeni: 'Yeni',
  ilerledi: 'İlerledi',
  korundu: 'Korundu',
  suruyor: 'Sürüyor',
  geriledi: 'Geriledi',
  kayboldu: 'Artık geçmiyor',
}

export const RESULT_LABELS = {
  gelisti: 'Gelişti',
  degismedi: 'Değişmedi',
  geriledi: 'Geriledi',
  inceleniyor: 'Öğretmen inceliyor',
  degerlendirilemedi: 'Değerlendirilemedi',
}

export const SUGGESTION_KIND_LABELS = {
  takip_sorusu: 'Takip sorusu',
  tekrar_etkinligi: 'Tekrar etkinliği',
}

export const ROLE_LABELS = {
  student: 'Öğrenci',
  teacher: 'Öğretmen',
}

// Falls back to the raw value so an unknown value is still visible instead of blank.
export function label(map, value) {
  return map[value] ?? value ?? ''
}
