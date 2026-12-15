// All equipment uses the companion's 360 x 310 coordinate system.
const dark = '#101D2C';
const light = '#F4F2EC';
const metal = 'url(#alloy)';
const porcelain = 'url(#suit)';

function Wing() {
  return (
    <g className="wing-panel">
      <path
        d="M89 143 Q20 114 -113 32 Q-140 16 -135 49 Q-107 172 -33 225 Q-3 244 30 279 L125 313 Z"
        fill={porcelain}
      />
      <path d="M64 155 -126 42 Q-104 130 -56 176 L81 250Z" fill={dark} />
      <path d="M52 178 -110 65 Q-85 136 -52 160 L60 223Z" fill="url(#edge)" stroke="none" />
      <path
        d="M-113 75 Q-87 165 32 239 M-87 140 L20 245 M-54 188 L2 240"
        stroke={light}
        strokeWidth="3"
        opacity=".72"
      />
      <path d="M-127 41 46 131 M-104 52 -20 101" stroke={light} strokeWidth="5" />
      <path d="M-130 44 Q-140 24 -124 29 L-10 92" fill="none" stroke={light} strokeWidth="7" />
      <path d="M-121 87l19 6 18 34-19-7Z" fill={light} />
      <path d="M-78 181 Q-25 225 58 253 L93 301 Q33 282 -78 181" fill={dark} />
    </g>
  );
}

function SpaceSuit() {
  return (
    <g className="gear space-kit" fill={porcelain}>
      <rect x="59" y="176" width="249" height="184" rx="42" fill={metal} />
      <rect x="82" y="194" width="199" height="172" rx="32" fill={dark} />
      {[0, 1].map((side) => (
        <g key={side} transform={side ? 'translate(360 0) scale(-1 1)' : undefined}>
          <g className={side ? 'salute' : 'eva-arm'}>
            <path d="M116 249 Q84 222 54 257 L16 302 Q-4 342 35 355 Q71 364 121 290Z" />
            <path
              d="M53 259 Q83 259 103 299 M35 277 Q62 277 87 315 M25 292 Q50 290 73 329"
              fill="none"
              strokeWidth="8"
              opacity=".65"
            />
            <path d="M10 311Q37 307 64 340L48 357Q21 328 1 331Z" fill={metal} />
            <path d="M45 353Q25 320 2 328Q-35 350 -7 373Q13 390 32 367Q52 376 45 353Z" />
            <path d="M-10 342l21 17m2-26 13 14" strokeWidth="3" />
          </g>
          <path d="M100 331 L77 388 Q65 417 100 429 Q148 443 165 369 L172 333Z" />
          <path d="M89 366l64 23m-71-8 62 22" strokeWidth="7" />
          <path d="M78 385Q51 378 49 410Q47 431 103 445Q125 448 137 409Z" fill={metal} />
          <path d="M51 407q35 3 77 28" fill="none" strokeWidth="8" />
        </g>
      ))}
      <path d="M85 241Q64 301 99 360Q180 397 260 359Q289 291 268 233Z" />
      <path d="M92 322Q163 363 271 322L262 349Q186 390 98 349Z" fill={dark} />
      <rect x="125" y="274" width="100" height="70" rx="15" fill={dark} stroke={light} />
      <rect x="139" y="289" width="49" height="21" rx="4" fill={metal} />
      <circle cx="205" cy="300" r="7" fill={light} />
      <path d="M144 326h15m8 0h15m9 0h15" stroke={light} strokeWidth="6" />
      <ellipse cx="178" cy="242" rx="125" ry="44" fill={metal} />
      <path d="M288 79V-4" stroke={light} strokeWidth="8" />
      <circle cx="288" cy="-6" r="10" fill={metal} />
      <ellipse cx="179" cy="145" rx="169" ry="147" />
      <ellipse cx="179" cy="145" rx="153" ry="134" fill={dark} />
    </g>
  );
}

export function RearGear() {
  return (
    <>
      <defs>
        <linearGradient id="alloy">
          <stop stopColor={dark} />
          <stop offset=".2" stopColor={light} />
          <stop offset=".37" stopColor={light} />
          <stop offset=".76" stopColor={dark} />
          <stop offset="1" stopColor={light} />
        </linearGradient>
        <linearGradient id="suit" x1=".35" y1=".1" x2=".6" y2="1">
          <stop stopColor={light} />
          <stop offset=".55" stopColor={light} />
          <stop offset="1" stopColor={dark} />
        </linearGradient>
        <clipPath id="bit">
          <path d="M119 10 182-121 244 10Z" />
        </clipPath>
      </defs>
      <g stroke={dark} strokeWidth="5" strokeLinejoin="round">
        <g className="gear sky-kit">
          <Wing />
          <g transform="translate(360 0) scale(-1 1)">
            <Wing />
          </g>
          <path d="M55 190Q65 330 172 356Q297 329 305 190Z" fill={dark} stroke={light} />
          <path d="M81 224 172 329 280 217" stroke={light} strokeWidth="20" />
          <rect x="147" y="277" width="52" height="40" rx="8" fill={metal} />
        </g>
        <SpaceSuit />
        <g className="gear water-kit">
          <g transform="rotate(12 311 151)">
            <rect x="270" y="57" width="99" height="229" rx="42" fill={metal} stroke={light} />
            <path d="M286 92h72m-76 132h81" strokeWidth="18" />
            <path d="M314 57V28h39" stroke={light} strokeWidth="13" />
            <rect x="341" y="16" width="24" height="25" rx="4" fill={metal} />
          </g>
        </g>
      </g>
    </>
  );
}

function Scuba() {
  return (
    <g className="gear water-kit">
      <path d="M269 123 322 115 324 154 254 170Z" fill={dark} stroke={light} />
      <path
        d="M153 102C60 89 44 110 53 155C59 199 99 203 129 182L151 164L176 187C223 211 259 180 258 132Q254 89 153 102Z"
        stroke={dark}
        strokeWidth="21"
      />
      <path
        d="M153 102C60 89 44 110 53 155C59 199 99 203 129 182L151 164L176 187C223 211 259 180 258 132Q254 89 153 102Z"
        fill={light}
        fillOpacity=".09"
        stroke={porcelain}
        strokeWidth="11"
      />
      <path d="M76 126q4-12 30-10m75 0 34 1" stroke={light} strokeWidth="6" opacity=".65" />
      <path d="M151 107V162" stroke={metal} strokeWidth="8" />
      <path d="M169 218C226 351 379 307 344 210" stroke={light} strokeWidth="26" />
      <path d="M169 218C226 351 379 307 344 210" strokeWidth="20" />
      <path
        d="M169 218C226 351 379 307 344 210"
        stroke={light}
        strokeWidth="10"
        strokeDasharray="1 9"
        opacity=".55"
      />
      <rect x="90" y="199" width="122" height="26" rx="12" fill={metal} />
      <circle cx="150" cy="213" r="36" fill={metal} />
      <circle cx="150" cy="213" r="25" fill={dark} />
      <path d="M137 207h26m-26 12h26" stroke={light} strokeWidth="5" />
      <g className="air" stroke={light} strokeWidth="3" fill={light} fillOpacity=".17">
        <circle cx="18" cy="182" r="12" />
        <circle cx="-3" cy="174" r="7" />
        <circle cx="5" cy="160" r="17" />
      </g>
    </g>
  );
}

function Auger() {
  return (
    <g className="gear underground-kit">
      <path d="M118 10 182-121 245 10Z" fill={metal} stroke={light} />
      <g clipPath="url(#bit)">
        <g className="flutes" strokeLinecap="butt">
          {Array.from({ length: 7 }, (_, i) => (
            <g key={i} transform={'translate(0 ' + (-172 + i * 32) + ')'}>
              <path d="M94 36 272 -21" strokeWidth="19" />
              <path d="M94 29 272 -28" stroke={light} strokeWidth="4" />
            </g>
          ))}
        </g>
      </g>
      <rect x="110" y="0" width="143" height="36" rx="10" fill={metal} />
      <path d="M126 16h109" strokeWidth="13" strokeLinecap="butt" strokeDasharray="4 8" />
      <path d="M39 98Q55 18 180 18Q299 18 317 97Z" fill={porcelain} />
      <path d="M120 28 113 77 M241 28 251 83" strokeWidth="10" opacity=".5" />
      <path d="M32 99Q98 57 316 89Q339 98 315 112Q115 84 36 118Q13 116 32 99Z" fill={metal} />
      <circle cx="153" cy="68" r="36" fill={metal} />
      <circle cx="153" cy="68" r="28" fill={dark} />
      <circle cx="153" cy="68" r="20" fill={light} />
      <path d="M136 68h34m-17-17v34" strokeWidth="3" opacity=".24" />
    </g>
  );
}

function Alpine() {
  return (
    <g className="gear alpine-kit" strokeLinecap="round" strokeLinejoin="round">
      <g className="muffler">
        <path
          d="M257 244 Q323 202 373 237 T473 218L455 249 481 267Q407 314 343 273T261 282Z"
          fill={porcelain}
          stroke={light}
          strokeWidth="3"
        />
        <path d="M313 241Q333 240 378 261T451 259" fill="none" strokeWidth="9" />
      </g>
      <path d="M71 232Q183 280 279 221L291 242Q191 312 65 253Z" fill={metal} />
      <path d="M64 247Q175 287 289 235L292 264Q186 325 62 270Z" fill={porcelain} />
      <path d="M102 263L95 275M119 267L114 279M138 272L135 285" strokeWidth="6" />
      <path d="M46 105Q53 2 176 0Q296 4 311 109L273 90Q189 50 46 105Z" fill={porcelain} />
      <path
        d="M64 74Q169 21 300 73L308 105Q178 57 51 108Z"
        fill={dark}
        stroke={light}
        strokeWidth="2"
      />
      <path
        d="M119 8 128 43M150 1 153 38M183 1 181 36M215 9 211 39"
        strokeWidth="8"
        opacity=".35"
      />
      <path
        d="M78 63Q144 29 257 55Q268 88 226 94Q206 99 169 75Q139 104 109 99Q84 98 78 63Z"
        fill={dark}
        stroke={metal}
        strokeWidth="9"
      />
      <path d="M107 66 131 59 M191 55 215 56" stroke={light} strokeWidth="5" />
      <path
        d="M191 244 222 241 246 262 225 294 195 290 180 265Z"
        fill={dark}
        stroke={light}
        strokeWidth="3"
      />
      <path
        d="M188 268Q211 266 212 245Q215 265 237 266Q214 269 214 290Q210 270 188 268Z"
        fill={light}
        stroke="none"
      />
    </g>
  );
}

export function FrontGear() {
  return (
    <g stroke={dark} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round">
      <Scuba />
      <Auger />
      <Alpine />
      <g className="gear space-kit">
        <path
          d="M39 140C42 77 96 66 157 68C234 68 279 91 278 150C278 212 236 248 158 245C64 243 32 214 39 140Z"
          stroke={porcelain}
          strokeWidth="14"
        />
        <path d="M52 117Q74 79 143 82M265 168Q260 221 200 228" stroke={light} strokeWidth="5" />
        <path d="M128 28h97" stroke={dark} strokeWidth="18" />
        <path d="M143 28h28m17 0h19" stroke={light} strokeWidth="6" />
      </g>
    </g>
  );
}
