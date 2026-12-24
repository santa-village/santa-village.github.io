/* 산타마을의 사라진 선물 — 캐릭터·로고·아이콘 일러스트 */
(function () {
  'use strict';

  /* 털 장식: 아래쪽에 옅은 그림자를 깔고 흰 털 뭉치를 겹쳐 그림 */
  function fur(list) {
    var a = '', b = '';
    list.forEach(function (c) {
      a += '<circle cx="' + (c[0] + 1.5) + '" cy="' + (c[1] + 4.5) + '" r="' + c[2] + '" fill="#C6D4F2"/>';
      b += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="' + c[2] + '" fill="#FFFFFF"/>';
    });
    return a + b;
  }

  /* 산타: 모자·털·얼굴·수염·몸·팔이 서로 충분히 겹치도록 그려, 어느 동작에서도 틈이 생기지 않게 함.
     흔드는 팔(.santa-wave)은 어깨(216,228)를 축으로 돌고, 어깨 끝은 몸통 뒤에 숨겨져 있음. */
  function santa() {
    var s = '<svg viewBox="0 0 320 350" overflow="visible" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="산타 할아버지">';
    s += '<defs>' +
      '<linearGradient id="sCoat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F26A5E"/><stop offset=".45" stop-color="#DA4341"/><stop offset="1" stop-color="#A82B37"/></linearGradient>' +
      '<linearGradient id="sArm" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#B93340"/><stop offset=".6" stop-color="#D8423F"/><stop offset="1" stop-color="#E9584F"/></linearGradient>' +
      '<linearGradient id="sHat" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F4705F"/><stop offset=".5" stop-color="#DC4542"/><stop offset="1" stop-color="#B02E39"/></linearGradient>' +
      '<radialGradient id="sFace" cx=".42" cy=".36" r=".8"><stop offset="0" stop-color="#FFEBD6"/><stop offset=".65" stop-color="#FCD3B1"/><stop offset="1" stop-color="#EFB08A"/></radialGradient>' +
      '<linearGradient id="sFur" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#E4ECFC"/></linearGradient>' +
      '<radialGradient id="sCheek"><stop offset="0" stop-color="#FF8585" stop-opacity=".78"/><stop offset=".6" stop-color="#FF9A9A" stop-opacity=".35"/><stop offset="1" stop-color="#FF9A9A" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="sMit" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#46B07C"/><stop offset="1" stop-color="#1F6F4C"/></linearGradient>' +
      '<linearGradient id="sSack" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#B9875A"/><stop offset=".6" stop-color="#96683F"/><stop offset="1" stop-color="#70482C"/></linearGradient>' +
      '<linearGradient id="sGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFEFA8"/><stop offset=".55" stop-color="#F7C653"/><stop offset="1" stop-color="#D9952B"/></linearGradient>' +
      '<clipPath id="sBodyClip"><path d="M70,318 C50,256 76,212 110,204 L190,204 C224,212 250,256 230,318 Z"/></clipPath>' +
      '</defs>';
    s += '<ellipse cx="150" cy="344" rx="112" ry="6" fill="#0B1036" opacity=".34"/>';

    // 선물 자루(뒤쪽)
    s += '<path d="M18,336 C-4,300 8,262 38,250 C58,243 80,254 90,274 L98,336 Z" fill="url(#sSack)"/>' +
      '<path d="M26,300 q10,-22 6,-40 M52,330 q8,-36 -2,-72" fill="none" stroke="#6A452C" stroke-width="2.4" stroke-linecap="round" opacity=".4"/>' +
      '<g transform="rotate(-9 38 304)"><rect x="26" y="293" width="24" height="21" rx="3" fill="#E2B77B"/><rect x="26" y="293" width="24" height="21" rx="3" fill="none" stroke="#8A5E3A" stroke-width="1.4" stroke-dasharray="3 2.6"/></g>' +
      '<path d="M20,250 C10,236 20,220 32,228 C36,214 54,216 54,232 C62,232 64,246 56,252 Z" fill="#A8774C"/>' +
      '<path d="M32,228 q2,10 -2,20 M44,224 q2,12 0,24" fill="none" stroke="#7A5233" stroke-width="2" stroke-linecap="round" opacity=".6"/>' +
      '<path d="M20,251 Q40,262 60,251" fill="none" stroke="#F4CB7E" stroke-width="5.5" stroke-linecap="round"/>';

    // 흔드는 팔(몸통 뒤): 소매 → 장갑 → 소매 털
    s += '<g class="santa-wave">' +
      '<path d="M216,228 Q250,214 266,168" fill="none" stroke="#8E2231" stroke-width="41" stroke-linecap="round"/>' +
      '<path d="M216,228 Q250,214 266,168" fill="none" stroke="url(#sArm)" stroke-width="37" stroke-linecap="round"/>' +
      '<path d="M236,236 Q262,222 278,182" fill="none" stroke="#8E2231" stroke-width="7" stroke-linecap="round" opacity=".28"/>' +
      '<ellipse cx="266" cy="137" rx="8.5" ry="12" fill="#1F6F4C" transform="rotate(-38 266 137)"/>' +
      '<ellipse cx="283" cy="139" rx="19" ry="22" fill="url(#sMit)" transform="rotate(22 283 139)"/>' +
      '<path d="M276,126 q6,-8 14,-4" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" opacity=".3"/>' +
      fur([[256, 153, 11.5], [268, 162, 13], [280, 171, 11.5]]) +
      '</g>';

    // 장화
    s += '<path d="M82,340 q0,-14 16,-14 h30 q10,0 10,10 v4 q0,4 -4,4 h-48 q-4,0 -4,-4 Z" fill="#26263A"/><path d="M162,336 q0,-10 10,-10 h30 q16,0 16,14 q0,4 -4,4 h-48 q-4,0 -4,-4 Z" fill="#26263A"/>' +
      '<path d="M88,338 q2,-6 10,-6" fill="none" stroke="#6C6D8C" stroke-width="3" stroke-linecap="round"/><path d="M200,332 q9,1 11,8" fill="none" stroke="#6C6D8C" stroke-width="3" stroke-linecap="round"/>';

    // 몸통
    s += '<path d="M70,318 C50,256 76,212 110,204 L190,204 C224,212 250,256 230,318 Z" fill="url(#sCoat)"/>' +
      '<g clip-path="url(#sBodyClip)">' +
      '<path d="M196,200 C232,222 240,276 214,322 L250,322 L250,200 Z" fill="#8E2231" opacity=".34"/>' +
      '<ellipse cx="104" cy="258" rx="13" ry="34" fill="#FFFFFF" opacity=".12" transform="rotate(14 104 258)"/>' +
      '<path d="M138,200 h24 l3,122 h-30 Z" fill="url(#sFur)"/><path d="M157,200 h5 l3,122 h-7 Z" fill="#CBD8F4"/>' +
      '<path d="M152,238 q-5,4 -3,10" fill="none" stroke="#D3DEF6" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M54,262 Q150,288 246,262 L246,288 Q150,314 54,288 Z" fill="#26263A"/>' +
      '<path d="M54,263 Q150,289 246,263" fill="none" stroke="#5B5C7A" stroke-width="2.4"/>' +
      '</g>' +
      '<rect x="129" y="267" width="42" height="38" rx="8" fill="#9A6418"/><rect x="129" y="265" width="42" height="38" rx="8" fill="url(#sGold)"/>' +
      '<rect x="138" y="274" width="24" height="20" rx="4" fill="#26263A"/><rect x="149" y="281" width="15" height="6" rx="3" fill="url(#sGold)"/>' +
      '<path d="M134,271 q8,-4 16,-3" fill="none" stroke="#FFFBE0" stroke-width="2.4" stroke-linecap="round" opacity=".9"/>' +
      fur([[70, 314, 11.5], [88, 317, 12.5], [108, 318.5, 13], [129, 319, 13], [150, 319.5, 13.5], [171, 319, 13], [192, 318.5, 13], [212, 317, 12.5], [230, 314, 11.5]]);

    // 왼팔: 자루 입구를 잡은 손
    s += '<path d="M96,226 Q72,222 58,242" fill="none" stroke="#8E2231" stroke-width="38" stroke-linecap="round"/>' +
      '<path d="M96,226 Q72,222 58,242" fill="none" stroke="url(#sCoat)" stroke-width="34" stroke-linecap="round"/>' +
      '<ellipse cx="45" cy="260" rx="17" ry="19" fill="url(#sMit)" transform="rotate(-24 45 260)"/>' +
      '<ellipse cx="60" cy="266" rx="7.5" ry="10.5" fill="#1F6F4C" transform="rotate(-58 60 266)"/>' +
      '<path d="M36,252 q4,-7 12,-5" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" opacity=".28"/>' +
      fur([[44, 236, 10.5], [55, 245, 12], [66, 254, 10.5]]);

    // 머리
    s += '<ellipse cx="91" cy="153" rx="10" ry="12.5" fill="#F3BD98"/><ellipse cx="209" cy="153" rx="10" ry="12.5" fill="#F3BD98"/><ellipse cx="210" cy="154" rx="4.5" ry="7" fill="#E09C7A"/>' +
      '<ellipse cx="150" cy="147" rx="60" ry="57" fill="url(#sFace)"/>';

    // 수염
    s += '<path d="M88,150 C72,174 76,206 96,220 C98,238 114,250 130,244 C138,262 162,262 170,244 C186,250 202,238 204,220 C224,206 228,174 212,150 C200,170 178,182 150,182 C122,182 100,170 88,150 Z" fill="#8E2231" opacity=".22" transform="translate(0,7)"/>' +
      '<path d="M88,150 C72,174 76,206 96,220 C98,238 114,250 130,244 C138,262 162,262 170,244 C186,250 202,238 204,220 C224,206 228,174 212,150 C200,170 178,182 150,182 C122,182 100,170 88,150 Z" fill="url(#sFur)"/>' +
      '<path d="M212,150 C228,174 224,206 204,220 C202,238 186,250 170,244 C166,253 158,258 150,258 C178,244 204,210 206,166 Z" fill="#D3DEF6"/>' +
      '<path d="M100,204 q8,16 24,14 M178,226 q16,-2 22,-18 M136,240 q14,10 28,0 M112,186 q4,10 14,12 M176,198 q10,-2 14,-12" fill="none" stroke="#C2D0EE" stroke-width="3" stroke-linecap="round"/>';

    // 볼, 입, 콧수염, 코
    s += '<circle cx="109" cy="163" r="18" fill="url(#sCheek)"/><circle cx="191" cy="163" r="18" fill="url(#sCheek)"/>' +
      '<path d="M136,185 Q150,206 164,185 Z" fill="#8A1F2D"/><path d="M142,194 Q150,202 158,194 Q150,197 142,194 Z" fill="#F08A8A"/>' +
      '<path d="M150,170 C139,159 116,160 99,177 C94,182 96,189 103,188 C120,198 141,192 150,180 Z" fill="#FFFFFF"/>' +
      '<path d="M150,170 C161,159 184,160 201,177 C206,182 204,189 197,188 C180,198 159,192 150,180 Z" fill="#EDF2FE"/>' +
      '<path d="M110,180 q14,6 30,-2 M190,180 q-14,6 -30,-2" fill="none" stroke="#C9D6F2" stroke-width="2.4" stroke-linecap="round"/>' +
      '<ellipse cx="150" cy="164" rx="12.5" ry="10.5" fill="#F0977C"/><ellipse cx="146" cy="160" rx="4.6" ry="3.2" fill="#FFDCCB"/>';

    // 눈(깜빡임), 안경, 눈썹
    s += '<g class="santa-eyes"><ellipse cx="127" cy="145" rx="6.2" ry="8.2" fill="#2A2230"/><ellipse cx="173" cy="145" rx="6.2" ry="8.2" fill="#2A2230"/>' +
      '<circle cx="129.4" cy="141.8" r="2.5" fill="#FFFFFF"/><circle cx="175.4" cy="141.8" r="2.5" fill="#FFFFFF"/><circle cx="125" cy="148" r="1.1" fill="#FFFFFF" opacity=".7"/><circle cx="171" cy="148" r="1.1" fill="#FFFFFF" opacity=".7"/></g>' +
      '<path d="M118,153.5 Q127,147.5 136,153.5 L136,158 L118,158 Z M164,153.5 Q173,147.5 182,153.5 L182,158 L164,158 Z" fill="#FBD5B6"/><path d="M118,153.5 Q127,147.5 136,153.5 M164,153.5 Q173,147.5 182,153.5" fill="none" stroke="#E3A081" stroke-width="1.8" stroke-linecap="round"/>' +
      '<g fill="none" stroke="url(#sGold)" stroke-width="2.8" stroke-linecap="round"><circle cx="126" cy="146" r="15.5" fill="#FFFFFF" fill-opacity=".13"/><circle cx="174" cy="146" r="15.5" fill="#FFFFFF" fill-opacity=".13"/><path d="M141,143 Q150,137 159,143"/><path d="M110.5,144 L95,140 M189.5,144 L205,140"/></g>' +
      '<path d="M116,138 q4,-6 10,-6 M164,138 q4,-6 10,-6" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>' +
      '<path d="M107,131 C112,119 131,116 142,126 C131,123 119,125 110,134 Z" fill="#FFFFFF"/><path d="M193,131 C188,119 169,116 158,126 C169,123 181,125 190,134 Z" fill="#F1F5FE"/>';

    // 모자: 몸체(털 아래까지 내려감) → 털 테두리 → 앞으로 접혀 내려온 끝 → 방울
    s += '<path d="M79,126 C76,66 100,22 138,20 C182,18 226,58 223,126 Q150,96 79,126 Z" fill="url(#sHat)"/>' +
      '<path d="M138,20 C182,18 226,58 223,126 L200,116 C204,80 184,42 138,20 Z" fill="#8E2231" opacity=".32"/>' +
      '<path d="M140,20 C150,28 152,42 146,54 C130,84 100,96 86,116 C90,92 98,60 140,20 Z" fill="#7E1B2B" opacity=".42"/>' +
      '<path d="M86,121 Q150,93 214,121" fill="none" stroke="#C6D4F2" stroke-width="29" stroke-linecap="round" transform="translate(1,5)"/>' +
      '<path d="M86,121 Q150,93 214,121" fill="none" stroke="#FFFFFF" stroke-width="29" stroke-linecap="round"/>' +
      fur([[86, 121, 15.5], [101, 114.5, 15.5], [117, 110, 15.5], [133, 107.5, 15.5], [150, 106.5, 16], [167, 107.5, 15.5], [183, 110, 15.5], [199, 114.5, 15.5], [214, 121, 15.5]]) +
      '<path d="M104,112 q6,5 13,2 M140,104 q8,5 16,0 M180,108 q7,5 14,1" fill="none" stroke="#D3DEF6" stroke-width="2.4" stroke-linecap="round"/>' +
      '<path d="M142,19 C98,10 50,44 44,100 C42,124 44,142 50,156 L74,150 C68,130 78,102 100,84 C124,66 150,46 142,19 Z" fill="url(#sHat)"/>' +
      '<path d="M142,19 C150,46 124,66 100,84 C78,102 68,130 74,150 L65,153 C58,128 70,96 92,78 C116,58 138,44 142,19 Z" fill="#8E2231" opacity=".36"/>' +
      '<path d="M122,22 C90,26 62,54 56,96" fill="none" stroke="#FFFFFF" stroke-width="5" stroke-linecap="round" opacity=".2"/>' +
      fur([[61, 164, 16.5], [48, 159, 8.5], [73, 156, 8.5], [53, 174, 8.5], [72, 174, 8]]);
    return s + '</svg>';
  }

  /* 타이틀 로고 */
  function logo(club) {
    var s = '<svg viewBox="0 0 640 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + club + ' — 산타마을의 사라진 선물">';
    s += '<defs><linearGradient id="lgGold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFBE6"/><stop offset=".55" stop-color="#FFE08A"/><stop offset="1" stop-color="#FFB84A"/></linearGradient>' +
      '<linearGradient id="lgIce" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFFFFF"/><stop offset="1" stop-color="#CFE0FF"/></linearGradient>' +
      '<radialGradient id="lgGlow"><stop offset="0" stop-color="#FFD98A" stop-opacity=".5"/><stop offset="1" stop-color="#FFD98A" stop-opacity="0"/></radialGradient></defs>';
    s += '<ellipse cx="320" cy="190" rx="320" ry="150" fill="url(#lgGlow)"/>';
    // 리본 배너
    s += '<path d="M150,22 L130,40 L150,58 L178,58 L178,22 Z" fill="#8E2430"/><path d="M490,22 L510,40 L490,58 L462,58 L462,22 Z" fill="#8E2430"/>';
    s += '<rect x="164" y="14" width="312" height="46" rx="12" fill="#C63D3F"/><rect x="164" y="14" width="312" height="46" rx="12" fill="none" stroke="#FFE39A" stroke-width="2.500"/>';
    s += '<text x="320" y="46" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="25" fill="#FFF3D0" letter-spacing="2">' + club + '</text>';
    // 1줄: 산타마을의
    var l1 = ['산', '타', '마', '을', '의'], x1 = 320 - 2 * 60, i;
    for (i = 0; i < l1.length; i++) {
      var cx = x1 + i * 60;
      s += '<text x="' + cx + '" y="130" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="58" fill="#1B2A6B" stroke="#1B2A6B" stroke-width="12" stroke-linejoin="round">' + l1[i] + '</text>';
      s += '<text x="' + cx + '" y="126" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="58" fill="url(#lgIce)">' + l1[i] + '</text>';
    }
    // 2줄: 사라진 선물
    var l2 = [['사', 62], ['라', 162], ['진', 262], ['선', 388], ['물', 488]];
    l2.forEach(function (c, n) {
      var x = c[1] + 45;
      s += '<text x="' + x + '" y="260" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="102" fill="#4A1420" stroke="#4A1420" stroke-width="20" stroke-linejoin="round">' + c[0] + '</text>';
      s += '<text x="' + x + '" y="250" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="102" fill="#8E2430" stroke="#8E2430" stroke-width="20" stroke-linejoin="round">' + c[0] + '</text>';
      s += '<text x="' + x + '" y="250" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="102" fill="url(#lgGold)">' + c[0] + '</text>';
      // 글자 위에 쌓인 눈
      var y0 = 166 + (n % 2 ? 2 : 0), w = 40;
      s += '<path d="M' + (x - w) + ',' + (y0 + 6) + ' q4,-20 22,-16 q10,-12 26,-4 q16,-8 26,6 q10,4 6,14 q-6,8 -14,2 q-6,10 -18,2 q-10,10 -22,0 q-10,8 -18,0 q-8,2 -8,-4 Z" fill="#FFFFFF"/>';
      s += '<path d="M' + (x - w + 6) + ',' + (y0 + 8) + ' q14,6 26,0 q14,8 28,0 q8,4 16,-2" fill="none" stroke="#CFE0FF" stroke-width="3" stroke-linecap="round"/>';
    });
    // 장식: 호랑가시, 반짝이
    s += '<g transform="translate(64,118)"><path d="M0,0 q-22,-22 -40,-6 q10,4 8,14 q12,-6 16,6 q8,-12 16,-14 Z" fill="#2F8F5B"/><path d="M0,0 q4,-30 -18,-40 q0,10 -10,12 q10,6 6,18 q12,-6 22,10 Z" fill="#267A4D"/><circle cx="-2" cy="2" r="8" fill="#E5484D"/><circle cx="-14" cy="-2" r="7" fill="#FF6B6B"/><circle cx="-6" cy="-10" r="7" fill="#C63D3F"/></g>';
    [[580, 110, 12], [606, 150, 7], [40, 220, 8], [612, 250, 9]].forEach(function (p) {
      s += '<path d="M' + p[0] + ',' + (p[1] - p[2]) + ' q' + (p[2] * .18) + ',' + (p[2] * .82) + ' ' + p[2] + ',' + p[2] + ' q-' + (p[2] * .82) + ',' + (p[2] * .18) + ' -' + p[2] + ',' + p[2] + ' q-' + (p[2] * .18) + ',-' + (p[2] * .82) + ' -' + p[2] + ',-' + p[2] + ' q' + (p[2] * .82) + ',-' + (p[2] * .18) + ' ' + p[2] + ',-' + p[2] + ' Z" fill="#FFF6C9"/>';
    });
    s += '<text x="320" y="312" text-anchor="middle" font-family="NanumSquareRound, Apple SD Gothic Neo, Malgun Gothic, sans-serif" font-weight="800" font-size="23" fill="#DCE7FF" letter-spacing="6">크리스마스 보물찾기</text>';
    return s + '</svg>';
  }

  /* 개봉 연출용 큰 선물상자 (정면) */
  function bigGift(c, uid) {
    var b = c.b, r = c.r, gid = 'bgBody' + (uid || '');
    return '<svg viewBox="0 0 300 320" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><linearGradient id="' + gid + '" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="' + b + '"/><stop offset="1" stop-color="' + b + '" stop-opacity=".78"/></linearGradient></defs>' +
      '<ellipse cx="150" cy="302" rx="110" ry="12" fill="#0B1036" opacity=".4"/>' +
      '<g class="bg-body"><rect x="50" y="140" width="200" height="160" rx="10" fill="#1B2258"/><rect x="50" y="140" width="200" height="160" rx="10" fill="url(#' + gid + ')"/><rect x="50" y="140" width="200" height="26" fill="#0B1036" opacity=".22"/>' +
      '<rect x="130" y="140" width="40" height="160" fill="' + r + '"/><rect x="130" y="140" width="12" height="160" fill="#FFFFFF" opacity=".28"/>' +
      '<rect x="62" y="156" width="10" height="130" rx="5" fill="#FFFFFF" opacity=".22"/></g>' +
      '<g class="bg-lid"><rect x="36" y="104" width="228" height="52" rx="10" fill="#1B2258"/><rect x="36" y="104" width="228" height="52" rx="10" fill="' + b + '"/><rect x="36" y="104" width="228" height="16" rx="8" fill="#FFFFFF" opacity=".25"/>' +
      '<rect x="128" y="104" width="44" height="52" fill="' + r + '"/>' +
      '<path d="M150,106 C120,40 54,52 78,92 C92,112 132,110 150,106 Z" fill="' + r + '"/><path d="M150,106 C180,40 246,52 222,92 C208,112 168,110 150,106 Z" fill="' + r + '"/>' +
      '<path d="M150,106 C128,66 88,66 96,90 C104,104 134,106 150,106 Z" fill="#0B1036" opacity=".18"/><path d="M150,106 C172,66 212,66 204,90 C196,104 166,106 150,106 Z" fill="#0B1036" opacity=".28"/>' +
      '<ellipse cx="150" cy="104" rx="20" ry="16" fill="' + r + '"/><ellipse cx="146" cy="100" rx="8" ry="6" fill="#FFFFFF" opacity=".45"/></g>' +
      '</svg>';
  }

  var I = {
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.500 2M9 3h6"/></svg>',
    gift: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="8" width="18" height="4" rx="1"/><path d="M5 12v8h14v-8M12 8v12M12 8C10 4 7 5 7 6.500S10 8 12 8zM12 8c2-4 5-3 5-1.500S14 8 12 8z"/></svg>',
    musicOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V6l10-2v12"/><circle cx="6.500" cy="18" r="2.500"/><circle cx="16.500" cy="16" r="2.500"/></svg>',
    musicOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18V9M9 6l10-2v9"/><circle cx="6.500" cy="18" r="2.500"/><path d="M3 3l18 18"/></svg>',
    help: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 1 1 3.500 2.300c-.700.400-1 .900-1 1.700M12 17v.200"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.600" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    fit: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
    save: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7 11l5 5 5-5M5 20h14"/></svg>',
    talk: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 4C6.900 4 3 7.200 3 11.200c0 2.500 1.600 4.700 4 6l-.800 3.200c-.100.400.300.700.700.500l3.700-2.300c.500.100.900.100 1.400.100 5.100 0 9-3.200 9-7.200S17.100 4 12 4z"/></svg>',
    skip: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l7 7-7 7M13 5l7 7-7 7"/></svg>',
    hand: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>',
    lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>',
    star: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.500l2.700 6 6.300.700-4.700 4.300 1.300 6.300L12 16.600 6.400 19.800l1.300-6.300L3 9.200l6.300-.700z"/></svg>',
    bulb: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9.500 18h5M10.500 21h3M12 3a6 6 0 0 0-3.700 10.700c.700.600 1.100 1.300 1.200 2.300h5c.100-1 .500-1.700 1.200-2.300A6 6 0 0 0 12 3z"/></svg>',
    flask: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.800 3h10.400a2 2 0 0 0 1.800-3l-5-9V3M7.500 15h9"/></svg>'
  };

  /* 안내 상자 제목 옆에 놓는 작은 그림(48×48, 게임 그림과 같은 색): 산타 얼굴 · 축하 반짝임 · 트리 · 선물 */
  var MV = '<svg viewBox="0 0 48 48" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">';
  var M = {
    santa: MV +
      '<path d="M10.400 21.500C9.800 11 17.500 4.200 26.500 4.200C33 4.200 38.200 8.200 40.200 14L35 16.600C36.400 18.100 37.300 19.800 37.600 21.500Z" fill="#DA4341"/>' +
      '<path d="M26.500 4.200C33 4.200 38.200 8.200 40.200 14L35 16.600C33.400 11 30.400 6.600 26.500 4.200Z" fill="#A82B37" opacity=".6"/>' +
      '<circle cx="39.800" cy="15.600" r="4.300" fill="#FFFFFF"/><path d="M36.200 17.900A4.300 4.300 0 0 0 43.900 16.900A5.600 5.600 0 0 1 36.200 17.900Z" fill="#D3DEF6"/>' +
      '<circle cx="24" cy="29" r="11.600" fill="#FCD3B1"/>' +
      '<path d="M12.300 28.600C11.400 38.400 16.900 45.600 24 45.600C31.100 45.600 36.600 38.400 35.700 28.600C33.500 32.600 29.400 34.600 24 34.600C18.600 34.600 14.500 32.600 12.300 28.600Z" fill="#FFFFFF"/>' +
      '<path d="M35.700 28.600C36.600 38.400 31.100 45.600 24 45.600C29.600 42.800 33.500 37.200 33.700 31.600Z" fill="#D3DEF6"/>' +
      '<rect x="8" y="18.200" width="32" height="8.200" rx="4.100" fill="#FFFFFF"/><path d="M9 24.200Q11 26.400 13 26.400H35Q37 26.400 39 24.200Q37.400 25.200 35 25.200H13Q10.600 25.200 9 24.200Z" fill="#D3DEF6"/>' +
      '<circle cx="16.400" cy="31.600" r="2.600" fill="#FF9A9A" opacity=".75"/><circle cx="31.600" cy="31.600" r="2.600" fill="#FF9A9A" opacity=".75"/>' +
      '<ellipse cx="19.300" cy="29.600" rx="1.500" ry="1.900" fill="#2A2230"/><ellipse cx="28.700" cy="29.600" rx="1.500" ry="1.900" fill="#2A2230"/>' +
      '<path d="M24 33.600C21.600 31.400 17.400 32 15.800 34.700C18.300 37.100 22 36.700 24 34.900C26 36.700 29.700 37.100 32.200 34.700C30.600 32 26.400 31.400 24 33.600Z" fill="#FFFFFF" stroke="#C9D6F2" stroke-width=".7"/>' +
      '<ellipse cx="24" cy="32.800" rx="2.500" ry="2.100" fill="#F0977C"/></svg>',
    cheer: MV +
      '<path d="M22 5C23 15 26.500 18.500 37 20C26.500 21.500 23 25 22 35C21 25 17.500 21.500 7 20C17.500 18.500 21 15 22 5Z" fill="#FFE08A"/>' +
      '<path d="M22 5C23 15 26.500 18.500 37 20C26.500 21.500 23 25 22 35Z" fill="#F7C653"/>' +
      '<path d="M37.500 27.500C38 32 39.500 33.500 44 34C39.500 34.500 38 36 37.500 40.500C37 36 35.500 34.500 31 34C35.500 33.500 37 32 37.500 27.500Z" fill="#FFF4D6"/>' +
      '<path d="M11 32.500C11.400 35.600 12.400 36.600 15.500 37C12.400 37.400 11.400 38.400 11 41.500C10.600 38.400 9.600 37.400 6.500 37C9.600 36.600 10.600 35.600 11 32.500Z" fill="#F7C653"/>' +
      '<circle cx="38" cy="9" r="2.300" fill="#E2524E"/><circle cx="8.500" cy="8.500" r="1.900" fill="#46B07C"/><circle cx="26.500" cy="43" r="1.800" fill="#E2524E"/><circle cx="44" cy="21.500" r="1.600" fill="#46B07C"/></svg>',
    tree: MV +
      '<rect x="20.500" y="37.500" width="7" height="7.500" rx="1.600" fill="#7A4A2B"/>' +
      '<path d="M24 8.500L32.500 19.500H28.500L36.500 29.500H31.500L40 39.500H8L16.500 29.500H11.500L19.500 19.500H15.500Z" fill="#3C9C6C" stroke="#3C9C6C" stroke-width="1.600" stroke-linejoin="round"/>' +
      '<path d="M24 8.500L32.500 19.500H28.500L36.500 29.500H31.500L40 39.500H24Z" fill="#1F6B4A" opacity=".5"/>' +
      '<circle cx="19" cy="25.500" r="2" fill="#E2524E"/><circle cx="29" cy="34" r="2.100" fill="#FFE08A"/><circle cx="16.500" cy="35" r="1.800" fill="#FFFFFF"/><circle cx="27.500" cy="24" r="1.700" fill="#FFE08A"/><circle cx="23" cy="31" r="1.700" fill="#E2524E"/>' +
      '<path d="M24 1.800L25.900 5.800L30.300 6.400L27.100 9.400L27.900 13.800L24 11.700L20.100 13.800L20.900 9.400L17.700 6.400L22.100 5.800Z" fill="#FFE08A" stroke="#F7C653" stroke-width=".6" stroke-linejoin="round"/></svg>',
    gift: MV +
      '<rect x="8" y="21" width="32" height="23" rx="3" fill="#D8433F"/><rect x="8" y="23.500" width="32" height="3.200" fill="#8E2231" opacity=".4"/>' +
      '<rect x="5.500" y="14.500" width="37" height="9.500" rx="3" fill="#E2524E"/>' +
      '<rect x="20.500" y="14.500" width="7" height="29.500" fill="#F7C653"/><rect x="20.500" y="14.500" width="2.400" height="29.500" fill="#FFEFA8"/>' +
      '<path d="M24 14.500C19.500 5 9 6.500 12 12.200C14 15.600 20.500 15.200 24 14.500Z" fill="#F7C653"/><path d="M24 14.500C28.500 5 39 6.500 36 12.200C34 15.600 27.500 15.200 24 14.500Z" fill="#E9A93A"/>' +
      '<ellipse cx="24" cy="14" rx="3.200" ry="2.700" fill="#FFE08A"/></svg>'
  };

  window.Art = { santa: santa, logo: logo, bigGift: bigGift, icon: I, mini: M };
})();
