export type PrayerStepType =
  | 'sign-of-the-cross'
  | 'intention'
  | 'apostles-creed'
  | 'our-father'
  | 'hail-mary'
  | 'glory-be'
  | 'fatima'
  | 'mystery-announcement'
  | 'hail-holy-queen';

export interface PrayerStep {
  id: string;
  type: PrayerStepType;
  label: string;
  subLabel?: string;
  text?: string;
  mysteryIndex?: number;
  hmIndex?: number;
  isLargeBead?: boolean;
  beadIndex: number;
}

export const prayerTexts: Record<string, string> = {
  'sign-of-the-cross': `In the name of the Father, and of the Son, and of the Holy Spirit. Amen.`,

  'apostles-creed': `I believe in God, the Father Almighty, Creator of Heaven and earth; and in Jesus Christ, His only Son, Our Lord, Who was conceived by the Holy Spirit, born of the Virgin Mary, suffered under Pontius Pilate, was crucified, died, and was buried. He descended into Hell; the third day He rose again from the dead; He ascended into Heaven, and sitteth at the right hand of God, the Father Almighty; from thence He shall come to judge the living and the dead. I believe in the Holy Spirit, the Holy Catholic Church, the communion of Saints, the forgiveness of sins, the resurrection of the body and life everlasting. Amen.`,

  'our-father': `Our Father, Who art in Heaven, hallowed be Thy name; Thy Kingdom come, Thy will be done on earth as it is in Heaven. Give us this day our daily bread; and forgive us our trespasses as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.`,

  'hail-mary': `Hail Mary, full of grace, the Lord is with thee; blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.`,

  'glory-be': `Glory be to the Father, and to the Son, and to the Holy Spirit; as it was in the beginning, is now, and ever shall be, world without end. Amen.`,

  'fatima': `O my Jesus, forgive us our sins, save us from the fires of hell, lead all souls to Heaven, especially those who are in most need of Thy mercy. Amen.`,

  'hail-holy-queen': `Hail, Holy Queen, Mother of Mercy, our life, our sweetness, and our hope. To thee do we cry, poor banished children of Eve; to thee do we send up our sighs, mourning and weeping in this valley of tears. Turn then, most gracious Advocate, thine eyes of mercy toward us; and after this our exile, show unto us the blessed fruit of thy womb, Jesus. O clement, O loving, O sweet Virgin Mary.\n\nPray for us, O Holy Mother of God.\nThat we may be made worthy of the promises of Christ.\n\nAmen.`,
};

export const hmIntroLabels = ['for an increase of Faith', 'for an increase of Hope', 'for an increase of Charity'];

export function buildPrayerSequence(): PrayerStep[] {
  const steps: PrayerStep[] = [];
  let beadIndex = 0;

  steps.push({
    id: 'sign-of-the-cross-opening',
    type: 'sign-of-the-cross',
    label: 'Sign of the Cross',
    subLabel: 'Opening',
    text: prayerTexts['sign-of-the-cross'],
    beadIndex: beadIndex,
    isLargeBead: false,
  });

  steps.push({
    id: 'apostles-creed',
    type: 'apostles-creed',
    label: 'Apostles\' Creed',
    subLabel: 'On the Crucifix',
    text: prayerTexts['apostles-creed'],
    beadIndex: beadIndex++,
    isLargeBead: false,
  });

  steps.push({
    id: 'our-father-intro',
    type: 'our-father',
    label: 'Our Father',
    subLabel: '1st large bead',
    text: prayerTexts['our-father'],
    beadIndex: beadIndex++,
    isLargeBead: true,
  });

  for (let i = 0; i < 3; i++) {
    steps.push({
      id: `hail-mary-intro-${i + 1}`,
      type: 'hail-mary',
      label: 'Hail Mary',
      subLabel: hmIntroLabels[i],
      text: prayerTexts['hail-mary'],
      hmIndex: i + 1,
      beadIndex: beadIndex++,
    });
  }

  steps.push({
    id: 'glory-be-intro',
    type: 'glory-be',
    label: 'Glory Be',
    text: prayerTexts['glory-be'],
    beadIndex: beadIndex,
  });

  for (let m = 0; m < 5; m++) {
    steps.push({
      id: `mystery-${m + 1}`,
      type: 'mystery-announcement',
      label: `Mystery ${m + 1}`,
      mysteryIndex: m,
      beadIndex: beadIndex,
    });

    steps.push({
      id: `our-father-${m + 1}`,
      type: 'our-father',
      label: 'Our Father',
      subLabel: `${m + 1}${m === 0 ? 'st' : m === 1 ? 'nd' : m === 2 ? 'rd' : 'th'} Mystery`,
      text: prayerTexts['our-father'],
      mysteryIndex: m,
      beadIndex: beadIndex++,
      isLargeBead: true,
    });

    for (let hm = 0; hm < 10; hm++) {
      steps.push({
        id: `hail-mary-${m + 1}-${hm + 1}`,
        type: 'hail-mary',
        label: 'Hail Mary',
        subLabel: `${hm + 1} of 10`,
        text: prayerTexts['hail-mary'],
        mysteryIndex: m,
        hmIndex: hm + 1,
        beadIndex: beadIndex++,
      });
    }

    steps.push({
      id: `glory-be-${m + 1}`,
      type: 'glory-be',
      label: 'Glory Be',
      mysteryIndex: m,
      text: prayerTexts['glory-be'],
      beadIndex: beadIndex,
    });

    steps.push({
      id: `fatima-${m + 1}`,
      type: 'fatima',
      label: 'O My Jesus',
      subLabel: 'Fatima Prayer',
      mysteryIndex: m,
      text: prayerTexts['fatima'],
      beadIndex: beadIndex,
    });
  }

  steps.push({
    id: 'hail-holy-queen',
    type: 'hail-holy-queen',
    label: 'Hail Holy Queen',
    subLabel: 'Closing Prayer',
    text: prayerTexts['hail-holy-queen'],
    beadIndex: beadIndex,
  });

  steps.push({
    id: 'sign-of-the-cross-closing',
    type: 'sign-of-the-cross',
    label: 'Sign of the Cross',
    subLabel: 'Closing',
    text: prayerTexts['sign-of-the-cross'],
    beadIndex: beadIndex,
    isLargeBead: false,
  });

  return steps;
}
