// Some bundled logos need more than "fit the box". Anything uploaded through the CMS uses the default.
const TWEAKS = {
  '/assets/infosys.jpg': { tile: 'bg-[#1f74bf]' },
  '/assets/capgemini.png': { img: 'p-[17%]' }, // drawn edge to edge, needs breathing room
  '/assets/edx.svg': { img: 'invert-dark' }, // black on transparent
  '/assets/aws.png': { img: 'w-[84px] object-cover' }, // wide mark on a square canvas
  '/assets/awsdarksq.png': { img: 'w-[84px] object-cover' },
}

export function logoTweak(src) {
  return TWEAKS[src] ?? {}
}
