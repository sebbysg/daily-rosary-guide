export type MysterySet = 'joyful' | 'sorrowful' | 'glorious' | 'luminous';

export interface Mystery {
  name: string;
  reflection: string;
}

export interface MysteryGroup {
  set: MysterySet;
  title: string;
  color: string;
  mysteries: Mystery[];
}

export const mysteryGroups: Record<MysterySet, MysteryGroup> = {
  joyful: {
    set: 'joyful',
    title: 'The Joyful Mysteries',
    color: '#f0c040',
    mysteries: [
      {
        name: 'The Annunciation',
        reflection: 'The Angel Gabriel told Mary she would be the mother of Jesus, and she said yes with her whole heart.',
      },
      {
        name: 'The Visitation',
        reflection: 'Mary hurried to visit her cousin Elizabeth, and baby John leapt for joy in his mother\'s womb.',
      },
      {
        name: 'The Nativity',
        reflection: 'Baby Jesus was born in a humble stable in Bethlehem, bringing light and hope to the whole world.',
      },
      {
        name: 'The Presentation',
        reflection: 'Mary and Joseph brought baby Jesus to the Temple, where holy Simeon recognised Him as the Saviour.',
      },
      {
        name: 'The Finding in the Temple',
        reflection: 'After three days of searching, Mary and Joseph found twelve-year-old Jesus in the Temple, teaching the wise elders.',
      },
    ],
  },
  sorrowful: {
    set: 'sorrowful',
    title: 'The Sorrowful Mysteries',
    color: '#b06090',
    mysteries: [
      {
        name: 'The Agony in the Garden',
        reflection: 'In the Garden of Gethsemane, Jesus prayed to His Father with such love that He sweated drops of blood.',
      },
      {
        name: 'The Scourging at the Pillar',
        reflection: 'Jesus was cruelly whipped by soldiers, suffering great pain because He loves each one of us so much.',
      },
      {
        name: 'The Crowning with Thorns',
        reflection: 'Soldiers pressed a crown of sharp thorns on Jesus\' head, mocking Him as King — but He truly is our King.',
      },
      {
        name: 'The Carrying of the Cross',
        reflection: 'Jesus carried the heavy cross through the streets of Jerusalem, falling three times but never giving up His love for us.',
      },
      {
        name: 'The Crucifixion',
        reflection: 'Jesus died on the cross for our sins, opening the gates of Heaven for all who believe in Him.',
      },
    ],
  },
  glorious: {
    set: 'glorious',
    title: 'The Glorious Mysteries',
    color: '#50c0a0',
    mysteries: [
      {
        name: 'The Resurrection',
        reflection: 'On Easter Sunday, Jesus rose from the dead, conquering sin and death forever — Alleluia!',
      },
      {
        name: 'The Ascension',
        reflection: 'Forty days after Easter, Jesus rose up to Heaven before the eyes of His disciples, promising to come again.',
      },
      {
        name: 'The Descent of the Holy Spirit',
        reflection: 'At Pentecost, the Holy Spirit came down on Mary and the Apostles like tongues of fire, giving them courage to spread the Good News.',
      },
      {
        name: 'The Assumption of Mary',
        reflection: 'At the end of her life, Mary was taken body and soul into Heaven, where she is with Jesus forever.',
      },
      {
        name: 'The Coronation of Mary',
        reflection: 'In Heaven, God crowned Mary as Queen of Heaven and Earth, our most powerful and loving intercessor.',
      },
    ],
  },
  luminous: {
    set: 'luminous',
    title: 'The Luminous Mysteries',
    color: '#5090e0',
    mysteries: [
      {
        name: 'The Baptism of Jesus',
        reflection: 'When Jesus was baptised in the Jordan River, the Father\'s voice said "This is my beloved Son" and the Holy Spirit descended like a dove.',
      },
      {
        name: 'The Wedding at Cana',
        reflection: 'At a wedding feast, Mary asked Jesus to help — and He turned water into wine, performing His very first miracle.',
      },
      {
        name: 'The Proclamation of the Kingdom',
        reflection: 'Jesus travelled through towns and villages, healing the sick and telling everyone that God\'s Kingdom of love is near.',
      },
      {
        name: 'The Transfiguration',
        reflection: 'On a high mountain, Jesus shone with blinding light and Moses and Elijah appeared beside Him, showing His divine glory.',
      },
      {
        name: 'The Institution of the Eucharist',
        reflection: 'At the Last Supper, Jesus took bread and wine and said "This is my Body, this is my Blood" — giving us the greatest gift of Himself.',
      },
    ],
  },
};

export function getTodaysMysterySet(): MysterySet {
  const day = new Date().getDay();
  switch (day) {
    case 0: return 'glorious';
    case 1: return 'joyful';
    case 2: return 'sorrowful';
    case 3: return 'glorious';
    case 4: return 'luminous';
    case 5: return 'sorrowful';
    case 6: return 'joyful';
    default: return 'joyful';
  }
}
