/**
 * SSE streaming logic for the Sorting Hat monologue.
 */

export interface HatLine {
  house: string;
  line: string;
  stanzaIndex: number;
  done: boolean;
}

const STANZAS = {
  Gryffindor: [
    ["Ah, a brave heart beats within your chest,", "Courage and daring are yours, no rest!", "With sword in hand and lion's might,", "To Gryffindor you shall take flight!"],
    ["The bravest are sorted beneath my brim,", "Where flames burn high and the wolves run slim.", "Your spirit burns brighter than morning sun,", "Gryffindor, brave one, your house is won!"],
  ],
  Slytherin: [
    ["Oho, ambition stirs within your soul,", "A cunning mind with clever goals.", "The serpents welcome those who seek,", "To Slytherin! Your path is unique."],
    ["Your cunning nature I can clearly see,", "Those who seek power belong with me.", "Use any Patronus, show what you've got,", "But only the corporeal passes the plot."],
  ],
  Ravenclaw: [
    ["A curious mind, an eagle's eye,", "To Ravenclaw! Where curious minds fly.", "Your intellect shines, your wit is keen,", "The wisest are the rarest seen."],
    ["Seek and you shall find the truth,", "Within these walls of aged youth.", "The stars themselves could not compare,", "To Ravenclaw! Intelligence is rare."],
  ],
  Hufflepuff: [
    ["A patient heart with loyalty true,", "To Hufflepuff! Where all are welcome through.", "The badger stands with gentle might,", "Your house is found, your path is right."],
    ["Through kindness, patience, work and trust,", "The Hufflepuffs are loyal and just.", "You shall find your place with those who care,", "To Hufflepuff! Your house is fair."],
  ],
};

export function* generateHatMonologue(house: string, _biasFromSlytherin: boolean = false): Generator<HatLine, void, unknown> { {
  const stanzas = STANZAS[house] || [["Your path I cannot yet discern...", "Perhaps another year you'll learn...", "Until that time, stay curious and kind...", "A fitting end, you'll surely find."]];
  let stanzaIdx = 0;
  for (const stanza of stanzas as string[][]) {
    if (stanza.length !== 4) continue;
    for (let i = 0; i < stanza.length; i++) {
      const line = stanza[i];
      const lastInStanza = i === stanza.length - 1;
      const lastStanza = stanzaIdx === stanzas.length - 1;
      yield { house, line, stanzaIndex: stanzaIdx, done: lastStanza && lastInStanza };
    }
    stanzaIdx++;
  }
}

export function buildSSEPayload(event) {
  return "event: hat_voice\ndata: " + JSON.stringify(event) + "\n\n";
}
