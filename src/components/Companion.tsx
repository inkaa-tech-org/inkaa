import { FrontGear, RearGear } from './ExpeditionGear';
// The companion is an illustration. Its visor echoes the cut-out in the Horizon mark.
export function Companion() {
  return (
    <button
      type="button"
      className="companion"
      data-expression="hello"
      aria-label="Play with tara, the INKAA mascot"
      disabled
    >
      <svg aria-hidden="true" viewBox="0 0 360 310" fill="none">
        <defs>
          <radialGradient id="shell" cx="32%" cy="17%" r="80%">
            <stop stopColor="#F4F2EC" />
            <stop offset=".43" stopColor="#F4F2EC" />
            <stop offset=".87" stopColor="#101D2C" stopOpacity=".63" />
            <stop offset="1" stopColor="#101D2C" />
          </radialGradient>
          <radialGradient id="visor" cx="34%" cy="-24%" r="88%">
            <stop stopColor="#F4F2EC" stopOpacity=".72" />
            <stop offset=".65" stopColor="#101D2C" />
            <stop offset="1" stopColor="#101D2C" />
          </radialGradient>
          <linearGradient id="ceramic" x2=".35" y2="1">
            <stop stopColor="#F4F2EC" />
            <stop offset=".23" stopColor="#F4F2EC" />
            <stop offset=".96" stopColor="#F4F2EC" stopOpacity=".32" />
          </linearGradient>
          <linearGradient id="edge" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#F4F2EC" />
            <stop offset=".55" stopColor="#F4F2EC" stopOpacity=".12" />
            <stop offset="1" stopColor="#F4F2EC" stopOpacity=".8" />
          </linearGradient>
          <clipPath id="polished-visor">
            <path d="M51 147C53 103 80 84 127 81C201 75 261 92 266 143C271 201 237 231 167 231C102 231 43 217 51 147Z" />
          </clipPath>
          <linearGradient id="reflected-sky" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="#F4F2EC" stopOpacity=".92" />
            <stop offset="1" stopColor="#F4F2EC" stopOpacity="0" />
          </linearGradient>
        </defs>
        <RearGear />
        <g fill="#101D2C" stroke="url(#edge)" strokeWidth="2">
          <g className="fin fin-left">
            <path d="M77 119Q45 93 29 105Q1 121 18 182Q28 220 48 217Q68 215 81 184Z" />
            <path d="M53 107Q17 84 16 151Q17 222 54 213Q31 164 53 107Z" fill="url(#ceramic)" />
            <path d="M32 122q-14 22 4 67" stroke="#F4F2EC" strokeWidth="4" />
          </g>
          <path d="M174 39C252 35 303 86 305 150C308 226 252 271 182 272C104 273 52 228 49 156C46 91 96 42 174 39Z" />
          <path
            d="M174 39C252 35 303 86 305 150C308 226 252 271 182 272C104 273 52 228 49 156C46 91 96 42 174 39Z"
            fill="#F4F2EC"
          />
          <path
            d="M174 39C252 35 303 86 305 150C308 226 252 271 182 272C104 273 52 228 49 156C46 91 96 42 174 39Z"
            fill="url(#shell)"
          />
          <path
            d="M258 67Q205 65 177 90M86 74Q102 81 109 93M227 239l9 15"
            stroke="#101D2C"
            opacity=".45"
            strokeWidth="1"
          />
          <path
            d="M51 147C53 103 80 84 127 81C201 75 261 92 266 143C271 201 237 231 167 231C102 231 43 217 51 147Z"
            strokeWidth="6"
          />
          <path
            d="M51 147C53 103 80 84 127 81C201 75 261 92 266 143C271 201 237 231 167 231C102 231 43 217 51 147Z"
            fill="url(#visor)"
          />
          <path
            d="M67 134C76 75 210 79 243 117C186 97 89 104 67 134Z"
            fill="#F4F2EC"
            opacity=".1"
            stroke="none"
          />
          <path d="M85 203Q162 240 233 207" opacity=".32" />
          <g className="refraction" aria-hidden="true" stroke="none">
            <g clipPath="url(#polished-visor)">
              <g className="reflected-land" fill="url(#reflected-sky)">
                <path d="M-20 128 64 110 107 126 133 115 156 126 201 103 221 112 250 96 310 110V38H-20Z" />
              </g>
              <g className="reflected-sky" fill="url(#reflected-sky)">
                <path d="M15 143Q90 54 315 98V57H15Z" />
                <path d="M35 158Q123 78 290 112V100Q78 73 35 158" />
              </g>
              <g className="reflected-water" fill="url(#reflected-sky)">
                <path d="M15 97Q41 130 108 109T205 101T307 96V39H15Z" />
                <path d="M24 215Q85 178 138 213T320 185V240H24Z" />
              </g>
              <g className="reflected-space" fill="#F4F2EC">
                <path d="M24 167Q122 43 293 133Q110 22 24 167" />
                <circle cx="81" cy="141" r="2.4" />
                <circle cx="162" cy="106" r="2" />
                <circle cx="226" cy="124" r="1.7" />
              </g>
              <path
                className="reflected-underground"
                d="M-12 236 121 208 150 215 190 200 226 211 291 155V240Z"
                fill="#F4F2EC"
              />
            </g>
            <path className="shell-light" d="M70 99Q153 -15 262 82Q182 19 70 99" fill="#F4F2EC" />
          </g>
          <g
            className="gaze"
            stroke="#F4F2EC"
            strokeWidth="8"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <g className="eye">
              <g className="hello">
                <rect
                  x="102"
                  y="130"
                  width="15"
                  height="37"
                  rx="7.5"
                  fill="#F4F2EC"
                  stroke="none"
                />
                <path
                  d="M154 149Q186 147 190 120Q193 145 218 149Q193 151 190 178Q186 151 154 149Z"
                  fill="#F4F2EC"
                  strokeWidth="2"
                />
              </g>
              <g className="joy">
                <path d="M86 156q20-43 41 0m40-1q21-44 44-3" />
              </g>
              <g className="awe" fill="#F4F2EC" stroke="none">
                <ellipse cx="109" cy="146" rx="14" ry="22" />
                <ellipse cx="190" cy="147" rx="16" ry="25" />
              </g>
              <g className="stars" fill="#F4F2EC" strokeWidth="2">
                <path d="M72 149Q103 147 108 119Q112 147 138 149Q112 151 108 179Q103 152 72 149ZM155 149Q187 146 192 116Q196 145 224 149Q196 151 192 182Q187 152 155 149Z" />
              </g>
              <g className="sleep">
                <path d="M84 149q20 19 41 0m44 0q20 19 41 0" />
              </g>
              <g className="wink">
                <path d="M87 134l31 14-31 12" />
                <rect x="179" y="127" width="18" height="40" rx="9" stroke="none" fill="#F4F2EC" />
              </g>
              <g className="love" strokeWidth="3" fill="#F4F2EC">
                <path d="M108 175C42 134 94 108 108 138C123 107 169 134 108 175ZM192 175C126 134 178 108 192 138C207 107 253 134 192 175Z" />
              </g>
              <g className="dizzy" strokeWidth="6">
                <path d="M107 151q-8-9 3-13q14-4 16 11c3 22-37 28-39 0q-2-24 26-25M191 151q-8-9 3-13q14-4 16 11c3 22-37 28-39 0q-2-24 26-25" />
              </g>
              <g className="think">
                <path d="M85 152h38m50-16q16-16 32-5" />
                <path d="M192 150v9" strokeWidth="14" />
              </g>
            </g>
            <path className="smile" d="M134 177q15 19 31 0" strokeWidth="6" />
            <path className="laugh" d="M131 172h37q-18 35-37 0Z" strokeWidth="4" fill="#F4F2EC" />
            <ellipse className="gasp" cx="149" cy="184" rx="8" ry="10" strokeWidth="5" />
            <path className="pout" d="M137 180q13-7 24 0" strokeWidth="5" />
          </g>
          <g className="fin fin-right">
            <path d="M287 106Q307 90 329 107Q351 124 344 171Q340 209 312 225Q275 234 273 189C268 156 270 124 287 106Z" />
            <path
              d="M323 104Q356 117 344 176Q334 222 308 225Q281 224 285 173Q290 119 323 104Z"
              fill="url(#ceramic)"
            />
            <ellipse cx="319" cy="165" transform="rotate(12 319 165)" rx="19" ry="41" />
            <path
              d="M325 136Q338 160 316 193"
              strokeWidth="5"
              strokeLinecap="round"
              stroke="#F4F2EC"
            />
          </g>
        </g>
        <path d="M138 246q17 4 34 3" stroke="#101D2C" strokeWidth="4" strokeLinecap="round" />
        <path d="M137 246l11 2" stroke="#F4F2EC" strokeWidth="2" />
        <FrontGear />
      </svg>
      <span className="tara-name" aria-hidden="true">
        tara
      </span>
      <span className="sparks" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
      </span>
    </button>
  );
}
