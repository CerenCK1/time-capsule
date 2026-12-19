// Content of the demo class. Students here are fictional and have no Firebase account.
export const PUBLISHED_AT = '2026-09-19T05:00:00.000Z';
export const FIRST_SUBMITTED_AT = '2026-09-19T08:10:00.000Z';
export const SECOND_SUBMITTED_AT = '2026-12-19T07:30:00.000Z';

export const demoClass = {
  name: '9-A',
  subject: 'Coğrafya',
  level: '9. sınıf',
  term: '2026-2027 Güz',
  joinCode: 'IKLIM9',
};

// demoResponse: the first response of every jury student. Without it they write it themselves.
// students: fictional students as { name, first: [text, confidence], second: [text, confidence] }.
export const demoCapsules = [
  {
    title: 'İklim Değişikliği',
    question: 'Küresel ısınma neden oluşur?',
    outcome: 'Sera etkisini neden-sonuç ilişkisiyle açıklayabilme',
    keyConcepts: ['karbondioksit', 'atmosfer', 'sera gazı'],
    opensOn: '2026-12-19',
    demoResponse: ['Ozon tabakası delindiği için dünya ısınıyor.', 70],
    students: [
      {
        name: 'Elif Aydın', // improves
        first: ['Hava çok kirlendiği için dünya ısınıyor.', 60],
        second: ['Fosil yakıtlar yanınca atmosfere karbondioksit salınır. Karbondioksit bir sera gazı olduğu için yerden yayılan ısıyı tutar ve dünya ısınır.', 85],
      },
      {
        name: 'Mert Koç', // keeps a misconception
        first: ['Ozon tabakası delindiği için güneş ışınları daha çok giriyor ve dünya ısınıyor.', 80],
        second: ['Ozon tabakasındaki delik büyüyor. Bu delikten giren ışınlar dünyayı ısıtıyor.', 90],
      },
      {
        name: 'Zeynep Şahin', // keeps the same misconception
        first: ['Ozon deliğinden çok güneş geldiği için ısınıyor.', 65],
        second: ['Deodorantlar ozon tabakasını deliyor, ozon deliğinden giren ışınlar da dünyayı ısıtıyor.', 75],
      },
      {
        name: 'Can Demir', // starts with "I don't know"
        first: ['Bilmiyorum.', 0],
        second: ['Arabalardan ve fabrikalardan çıkan karbondioksit atmosferde birikiyor ve ısının uzaya kaçmasını engelliyor.', 70],
      },
      {
        name: 'Defne Yıldız', // gets worse
        first: ['Atmosferdeki sera gazları artınca ısı tutuluyor ve sıcaklık yükseliyor.', 70],
        second: ['Dünya ısınıyor çünkü hava eskisinden daha sıcak.', 60],
      },
      {
        name: 'Arda Çelik', // answers off topic
        first: ['Fabrikalardan çıkan gazlar havayı ısıtıyor.', 55],
        second: ['Dün maçta iki gol attık, çok güzel geçti.', 40],
      },
    ],
  },
  {
    title: 'Depremler',
    question: 'Depremler neden meydana gelir?',
    outcome: 'Levha hareketleri ile deprem ilişkisini açıklayabilme',
    keyConcepts: ['levha', 'fay hattı', 'gerilim', 'sismik dalga'],
    opensOn: '2027-01-15',
    demoResponse: ['Depremler yerin altında oluşan hareketlerden dolayı meydana gelir.', 50],
    students: [],
  },
  {
    title: 'Fotosentez',
    question: 'Bitkiler besinini nasıl üretir?',
    outcome: 'Fotosentezin girdilerini ve ürünlerini açıklayabilme',
    keyConcepts: ['ışık', 'karbondioksit', 'su', 'glikoz', 'oksijen'],
    opensOn: '2027-03-19',
    students: [],
  },
];
