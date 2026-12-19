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
  {
    title: 'Fotosentez',
    question: 'Bitkiler besinini nasıl üretir?',
    outcome: 'Fotosentezin girdilerini ve ürünlerini açıklayabilme',
    keyConcepts: ['ışık', 'karbondioksit', 'su', 'glikoz', 'oksijen'],
    opensOn: '2027-03-19',
    samples: {
      1: ['Bitkiler besinini topraktan kökleriyle alır. Güneş de büyümelerine yardım eder.', 60],
      2: ['Bitkiler besinini kendisi üretir. Yapraklarındaki klorofil ışığı yakalar, karbondioksit ve su bu enerjiyle glikoza dönüşür. Bu sırada oksijen açığa çıkar.', 85],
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
    demoResponse: ['Ağır olan önce düşer çünkü yerçekimi onu daha çok çeker.', 75],
    samples: {
      2: ['Hava direnci önemsizse ikisi aynı anda düşer. Yerçekimi ağır cismi daha büyük kuvvetle çeker ama kütlesi büyük olduğu için onu hızlandırmak da zordur. Bu yüzden yerçekimi ivmesi ikisinde de aynıdır. Tüyün geç düşmesinin nedeni hava direncidir.', 85],
    },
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
  {
    title: 'Elektrik Akımı',
    question: 'Bir ampul yanarken pilden gelen akıma ne olur?',
    outcome: 'Kapalı devrede akımın korunduğunu ve enerjinin dönüştüğünü açıklayabilme',
    keyConcepts: ['elektrik akımı', 'kapalı devre', 'enerji dönüşümü', 'direnç'],
    opensOn: '2027-02-12',
    demoResponse: ['Ampul akımı harcar, bu yüzden pile daha az akım geri döner.', 65],
    samples: {
      2: ['Akım ampulde harcanmaz, kapalı devrede ampule giren ve çıkan akım aynıdır. Ampulün direnci elektrik enerjisini ısı ve ışığa dönüştürür. Azalan şey akım değil, pilin enerjisidir.', 80],
    },
    students: [],
  },
];

const biologyCapsules = [
  {
    title: 'Virüsler ve Antibiyotik',
    question: 'Grip olunca antibiyotik kullanmak neden işe yaramaz?',
    outcome: 'Virüs ile bakteri arasındaki farkı antibiyotiğin etkisiyle ilişkilendirebilme',
    keyConcepts: ['virüs', 'bakteri', 'antibiyotik', 'bağışıklık'],
    opensOn: '2026-12-19',
    demoResponse: ['Antibiyotik bütün mikropları öldürür ama grip çok güçlü olduğu için geç etki eder.', 60],
    samples: {
      2: ['Gribe virüs neden olur. Antibiyotikler bakterilerin hücre duvarı gibi yapılarına etki eder, virüslerde bu yapılar yoktur. Bu yüzden gribi antibiyotik değil, bağışıklık sistemi yener. Gereksiz antibiyotik ise bakterilerin direnç kazanmasına yol açar.', 85],
    },
    students: [
      {
        name: 'Naz Arslan', // improves
        first: ['Grip ağır bir hastalık olduğu için antibiyotik yetmez.', 55],
        second: ['Gribe virüs neden olur, antibiyotik ise yalnızca bakterilere etki eder. Virüsü bağışıklık sistemi yener.', 90],
      },
      {
        name: 'Ali Yıldırım', // keeps a misconception
        first: ['Antibiyotik mikropları öldürür, düzenli içilirse grip de geçer.', 80],
        second: ['Antibiyotik virüsleri de öldürür ama dozu az gelirse işe yaramaz.', 85],
      },
      {
        name: 'Derya Polat', // gets worse
        first: ['Antibiyotik bakterilere karşıdır, grip ise virüsten olur.', 70],
        second: ['Grip soğuktan olduğu için ilaç işe yaramaz.', 60],
      },
    ],
  },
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
