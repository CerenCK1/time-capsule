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

// A jury student sees one capsule per state: İklim Değişikliği is ready, Depremler locked, Hücre Solunumu active
// and Serbest Düşme missed. Sending a second response adds the analyzing and completed states.
// demoResponse: the first response of every jury student. Without it they write it themselves,
// or have missed the capsule if it is already open.
// samples: ready-made answers for the "fill in" demo button, by round. The first one defaults to demoResponse.
// students: fictional students as { name, first: [text, confidence], second: [text, confidence] }.
export const demoCapsules = [
  {
    title: 'İklim Değişikliği',
    question: 'Küresel ısınma neden oluşur?',
    outcome: 'Sera etkisini neden-sonuç ilişkisiyle açıklayabilme',
    keyConcepts: ['karbondioksit', 'atmosfer', 'sera gazı'],
    opensOn: '2026-12-19',
    demoResponse: ['Ozon tabakası delindiği için dünya ısınıyor.', 70],
    samples: {
      2: ['Kömür ve petrol gibi fosil yakıtlar yanınca atmosferdeki karbondioksit artıyor. Karbondioksit bir sera gazı, yerden yayılan ısının uzaya kaçmasını zorlaştırıyor. Bu yüzden dünya giderek ısınıyor. Ozon tabakasının incelmesi ise farklı bir sorun.', 85],
    },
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
    samples: {
      2: ['Yer kabuğu levhalardan oluşur. Levhalar hareket ederken fay hatlarında gerilim birikir. Bu gerilim aniden boşalınca enerji sismik dalgalarla yayılır, yer sarsılır ve deprem olur.', 85],
    },
    students: [],
  },
];

const physicsCapsules = [
  {
    title: 'Serbest Düşme',
    question: 'Aynı yükseklikten bırakılan ağır ve hafif iki cisimden hangisi yere önce düşer? Nedenini açıkla.',
    outcome: 'Hava direnci önemsizken bütün cisimlerin aynı ivmeyle düştüğünü açıklayabilme',
    keyConcepts: ['yerçekimi ivmesi', 'hava direnci', 'kütle'],
    opensOn: '2026-12-19',
    students: [
      {
        name: 'Kerem Aslan', // improves
        first: ['Ağır cisim daha hızlı düşer, çünkü daha ağırdır.', 80],
        second: ['Hava direnci yoksa ikisi aynı anda düşer, çünkü yerçekimi ivmesi kütleye bağlı değildir.', 85],
      },
      {
        name: 'Selin Kaya', // keeps a misconception
        first: ['Ağır olan önce düşer, yerçekimi onu daha çok çeker.', 70],
        second: ['Kütlesi büyük olan cisim daha hızlı düşer, çünkü üzerindeki kuvvet daha büyüktür.', 85],
      },
      {
        name: 'Emre Doğan', // starts with "I don't know"
        first: ['Bilmiyorum.', 0],
        second: ['Hava olmasa aynı anda düşerler. Hava direnci hafif ve geniş cisimleri yavaşlatıyor.', 65],
      },
    ],
  },
];

const biologyCapsules = [
  {
    title: 'Hücre Solunumu',
    question: 'Hücreler ihtiyaç duyduğu enerjiyi nasıl elde eder?',
    outcome: 'Oksijenli solunumun girdilerini ve ürünlerini açıklayabilme',
    keyConcepts: ['glikoz', 'oksijen', 'mitokondri', 'ATP'],
    opensOn: '2027-04-16',
    samples: {
      1: ['Hücreler enerjiyi nefes alınca gelen havadan elde eder.', 55],
      2: ['Hücreler glikozu oksijenle parçalayarak enerji elde eder. Bu olayın büyük kısmı mitokondride gerçekleşir. Açığa çıkan enerji ATP olarak kullanılır, karbondioksit ve su oluşur.', 85],
    },
    students: [],
  },
];

// Every demo class with its capsules. The first one is the class in the presentation.
export const demoClasses = [
  { ...demoClass, capsules: demoCapsules },
  { name: '10-B', subject: 'Fizik', level: '10. sınıf', term: '2026-2027 Güz', joinCode: 'FIZIK10', capsules: physicsCapsules },
  { name: '11-A', subject: 'Biyoloji', level: '11. sınıf', term: '2026-2027 Güz', joinCode: 'BIYO11', capsules: biologyCapsules },
];

// Ready-made answer as [text, confidence], or undefined for capsules that are not part of the demo.
export function demoSample(joinCode, title, round) {
  const capsule = demoClasses.find((item) => item.joinCode === joinCode)?.capsules.find((item) => item.title === title);
  return capsule?.samples?.[round] ?? (round === 1 ? capsule?.demoResponse : undefined);
}
