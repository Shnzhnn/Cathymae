const streets=[
  'M-25 90L152 112Q208 120 267 106L445 64Q520 48 626 63',
  'M-30 256L110 241Q163 235 212 254L342 307Q396 327 455 305L622 244',
  'M83 -20L65 75Q56 125 86 166L156 262L193 353',
  'M233 -22L203 96Q196 128 215 153L298 247L342 349',
  'M372 -20L355 67Q349 116 379 144L472 228L504 351',
  'M138 -10L117 99','M285 42L558 -12','M285 110L307 170L314 239',
  'M18 198L112 201L187 183L257 189','M17 304L172 296L272 321',
  'M435 73L450 115Q466 155 512 173L609 190','M407 175L500 143L569 128',
  'M487 266L603 286','M323 247L405 225L440 230'
];
const blocks=[
  '27,111 58,116 66,141 37,139','109,130 164,135 150,165 123,170',
  '243,119 269,112 283,148 252,153','327,118 351,109 364,137 338,144',
  '392,94 424,86 439,113 402,125','121,213 157,204 176,223 143,226',
  '232,209 254,205 276,228 251,234','366,260 400,251 420,271 383,281',
  '475,188 504,183 534,201 487,216','524,86 553,84 546,111 515,114'
];
export const pickup={x:103,y:241};
export const dropoff={x:478,y:57};
export const route='M103 241 C147 234 166 236 191 246 Q206 252 219 242 L255 213 Q267 203 256 190 L216 145 Q204 131 210 120 Q215 115 233 113 L367 84 Q428 69 478 57';

export function DeliveryMapArtwork({routeRef,progress}) {
  return <svg viewBox="0 0 600 330" role="img" aria-label="Illustrated neighborhood map showing the pickup and drop-off route">
    <rect width="600" height="330" fill="#f2f0eb"/>
    <path d="M0 0H89L71 86L0 78ZM303 117L345 107L365 142L379 178L327 190ZM510 212L600 192V255L523 266ZM0 266L107 249L132 285L0 298Z" fill="#dcebd9"/>
    <path d="M588 -15C542 55 595 104 572 161S525 247 573 351H630V-15Z" fill="#cde7f0"/>
    <path d="M588 -15C542 55 595 104 572 161S525 247 573 351" fill="none" stroke="#b8dce4" strokeWidth="2"/>
    <g fill="#e5e1da">{blocks.map(points=><polygon key={points} points={points}/>)}</g>
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      {streets.map((d,i)=><path key={d} d={d} stroke="#e0dcd4" strokeWidth={i<5?16:9}/>)}
      {streets.map((d,i)=><path key={d} d={d} stroke={i===0?'#fff8df':'#fff'} strokeWidth={i<5?12:6}/>)}
      <path d={route} stroke="white" strokeWidth="11"/>
      <path d={route} ref={routeRef} stroke="#2161d5" strokeWidth="6" opacity=".86"/>
      {progress>0&&<path d={route} pathLength="100" stroke="#173b8b" strokeWidth="6" strokeDasharray={progress*100+' 100'}/>}
    </g>
    <text x="49" y="61">West Park</text><text x="325" y="156">Community Park</text>
    <text x="355" y="62" className="map-street-label" transform="rotate(-13 355 62)">Market Avenue</text>
    <text x="85" y="274" className="map-street-label">Kitchen Lane</text>
    <text x="572" y="219" transform="rotate(-79 572 219)" className="map-water-label">Riverside</text>
  </svg>;
}
