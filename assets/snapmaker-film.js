/* snapmaker_AI_Agent in five steps, 19.5 seconds: "From words to a print-ready 3MF — any FDM printer".
   Deterministic SVG+3D-projection film driven by one clock, so the site page and exported HD MP4/GIF
   show the exact same frames. Fixed viewBox (0 0 1000 1000); only opacity, stroke offsets, path shapes
   and transforms change. Nothing outside moves. */
(function(){
  var T=19.5, STEPS=[0,3.8,7.8,12.2,16.0,18.1];
  var HOT='#ff8a4c', HOT_HI='#ffd6bc', CAD='#38e8ff', OK='#34f5a8', RAW='#aaa2d6', MOON='#f5f4ef', DUST='#9b9aae';
  var BG='#0c0c10', PANE='#15151c', DEEP='#101017', HOT_BG='#1f140f', CAD_BG='#0f1a20', HAIR='rgba(255,255,255,.15)';

  var clamp=function(x){return x<0?0:x>1?1:x};
  var ramp=function(t,a,b){return clamp((t-a)/(b-a))};
  var ease=function(x){x=clamp(x);return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2};
  var easeOut=function(x){x=clamp(x);return 1-Math.pow(1-x,3)};
  var back=function(x){x=clamp(x);var c1=1.6,c3=c1+1;return x<=0?0:x>=1?1:1+c3*Math.pow(x-1,3)+c1*Math.pow(x-1,2)};
  var esc=function(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/"/g,'&quot;')};

  /* Hexagonal 3D toolkit mark (24x24): CAD wireframe left, luminous vertical seam, layered hotend solid right */
  var MARK=function(x,y,s,id){
    return '<g'+(id?' id="'+id+'"':'')+'>'+
      '<g transform="translate('+(x-12*s)+' '+(y-12*s)+') scale('+s+')">'+
      '<path d="M12 2.2 L3.5 7 L3.5 17 L12 21.8" fill="none" stroke="'+CAD+'" stroke-width="1.6" stroke-dasharray="2.4 2.2" stroke-linecap="round" stroke-linejoin="round"/>'+
      '<path d="M12 2.2 L20.5 7 L20.5 17 L12 21.8 Z" fill="rgba(255,138,76,.22)" stroke="'+HOT+'" stroke-width="1.6" stroke-linejoin="round"/>'+
      '<line x1="12" y1="9.6" x2="20.2" y2="9.6" stroke="'+HOT+'" stroke-width="1.35" stroke-linecap="round"/>'+
      '<line x1="12" y1="13.4" x2="20.2" y2="13.4" stroke="'+HOT+'" stroke-width="1.35" stroke-linecap="round"/>'+
      '<line x1="12" y1="17.1" x2="18.2" y2="17.1" stroke="'+HOT+'" stroke-width="1.35" stroke-linecap="round"/>'+
      '<line x1="12" y1="1" x2="12" y2="23" stroke="'+MOON+'" stroke-width="1.6" stroke-linecap="round"/>'+
      '</g></g>';
  };

  /* Isometric 3D projector centered at (cx, cy) */
  var isoProj=function(cx,cy,x,y,z,ang){
    var ca=Math.cos(ang), sa=Math.sin(ang);
    var rx=x*ca-y*sa, ry=x*sa+y*ca;
    return [cx+rx, cy+ry*0.48-z];
  };

  /* Build a crisp chamfered octagonal flange polygon at height z */
  var ringPts=function(cx,cy,r,z,ang,sides){
    var pts=[], n=sides||8;
    for(var i=0;i<n;i++){
      var a=(i/n)*Math.PI*2+Math.PI/8;
      pts.push(isoProj(cx,cy,Math.cos(a)*r,Math.sin(a)*r,z,ang));
    }
    return pts;
  };
  var polyStr=function(pts){return pts.map(function(p){return p[0].toFixed(1)+','+p[1].toFixed(1)}).join(' ')};

  function make(host,opts){
    var L=Object.assign({
      prompt:'"Wall hook for headphones, 45 mm wide, PLA"',
      spec1:'45 × 60 × 28 mm', spec2:'Wall 2.4 mm', spec3:'Hole Ø 4.3 mm',
      p1:'Snapmaker U1', p1sub:'270³ · 4 toolheads · Snapmaker Orca',
      p2:'Bambu Lab', p2sub:'256³ · AMS · Bambu Studio',
      p3:'Prusa MK4', p3sub:'250×210 · PrusaSlicer',
      p4:'Klipper / Voron', p4sub:'300³ · Moonraker · OrcaSlicer',
      cadTitle:'part.scad',
      dfam1:'Watertight', dfam2:'Walls ≥ 0.8 mm', dfam3:'Fits bed',
      pkgTitle:'part.3mf', pkgSub:'Ready for your slicer',
      l0:'L0 · Slicer-First', l0a:'3MF + guide card', l0b:'Default · any printer',
      l1:'L1 · Slice + Upload', l1a:'Auto-flat slice', l1b:'Upload · print=false',
      l2:'L2 · Safety Gate', l2a:'Preflight + camera', l2b:'Explicit START PRINT',
      safe1:'No invented G-code', safe2:'Human START PRINT gate',
      left:'Describe it.', right:'Print it.'
    },opts&&opts.labels);

    var stage=host.querySelector('.film-stage');
    var btns=[].slice.call(host.querySelectorAll('.film-steps button'));
    var playBtn=host.querySelector('.film-play');
    var caps=[].slice.call(host.querySelectorAll('.film-cap p'));

    var ns='http://www.w3.org/2000/svg';
    var svg=document.createElementNS(ns,'svg');
    svg.setAttribute('viewBox','0 0 1000 1000');
    svg.setAttribute('role','img');
    svg.setAttribute('aria-label',(opts&&opts.alt)||'How snapmaker_AI_Agent works');

    /* Pre-build 14 stacked 3D layer polygons for Step 3 */
    var layersMarkup='';
    for(var li=0;li<14;li++){
      layersMarkup+='<polygon id="sm-lo-'+li+'" fill="rgba(255,138,76,.14)" stroke="'+HOT+'" stroke-width="2.1" stroke-linejoin="round" opacity="0"/>'+
                    '<polygon id="sm-li-'+li+'" fill="none" stroke="'+CAD+'" stroke-width="1.2" opacity="0"/>';
    }

    /* Pre-build bed grid lines for Step 2 */
    var bedGrid='';
    for(var g=-4;g<=4;g++){
      bedGrid+='<line id="sm-gx-'+(g+4)+'" stroke="'+CAD+'" stroke-width="1.2" opacity="0.28"/>';
      bedGrid+='<line id="sm-gy-'+(g+4)+'" stroke="'+CAD+'" stroke-width="1.2" opacity="0.28"/>';
    }

    svg.innerHTML=
      '<defs>'+
        '<radialGradient id="sm-g-hot" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="'+HOT+'" stop-opacity=".28"/><stop offset="100%" stop-color="'+HOT+'" stop-opacity="0"/></radialGradient>'+
        '<radialGradient id="sm-g-cad" cx="50%" cy="50%" r="50%"><stop offset="0%" stop-color="'+CAD+'" stop-opacity=".22"/><stop offset="100%" stop-color="'+CAD+'" stop-opacity="0"/></radialGradient>'+
        '<linearGradient id="sm-axis-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="'+HOT+'" stop-opacity="0"/><stop offset="50%" stop-color="'+HOT_HI+'" stop-opacity="1"/><stop offset="100%" stop-color="'+HOT+'" stop-opacity="0"/></linearGradient>'+
        '<filter id="sm-glow" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="7" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>'+
        '<pattern id="sm-dots" width="32" height="32" patternUnits="userSpaceOnUse"><circle cx="16" cy="16" r="1" fill="rgba(255,255,255,.07)"/></pattern>'+
      '</defs>'+
      '<rect width="1000" height="1000" fill="'+BG+'"/>'+
      '<rect width="1000" height="1000" fill="url(#sm-dots)"/>'+
      '<circle id="sm-ambient-hot" cx="620" cy="520" r="340" fill="url(#sm-g-hot)" opacity="0.6"/>'+
      '<circle id="sm-ambient-cad" cx="340" cy="480" r="300" fill="url(#sm-g-cad)" opacity="0.5"/>'+

      /* SCENE 1: Natural request -> extracted real-world dimensions */
      '<g id="sm-s1" opacity="0">'+
        '<rect x="110" y="210" width="780" height="156" rx="22" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/>'+
        '<circle cx="156" cy="252" r="7" fill="'+RAW+'"/>'+
        '<text x="176" y="258" fill="'+RAW+'" font-size="18" font-family="Inter,system-ui,sans-serif" font-weight="500" letter-spacing="0.06em">PLAIN REQUEST</text>'+
        '<text x="150" y="318" fill="'+MOON+'" font-size="28" font-family="Newsreader,Georgia,serif" font-style="italic">'+esc(L.prompt)+'</text>'+
        /* Converging blueprint lines */
        '<path id="sm-s1-l1" pathLength="1" d="M260 366 C260 445 310 475 310 535" fill="none" stroke="'+CAD+'" stroke-width="2" stroke-dasharray="1" stroke-dashoffset="1"/>'+
        '<path id="sm-s1-l2" pathLength="1" d="M500 366 L500 535" fill="none" stroke="'+HOT+'" stroke-width="2.2" stroke-dasharray="1" stroke-dashoffset="1"/>'+
        '<path id="sm-s1-l3" pathLength="1" d="M740 366 C740 445 690 475 690 535" fill="none" stroke="'+CAD+'" stroke-width="2" stroke-dasharray="1" stroke-dashoffset="1"/>'+
        /* 3 extracted spec pills */
        '<g id="sm-sp1" opacity="0"><rect x="135" y="545" width="230" height="74" rx="16" fill="'+CAD_BG+'" stroke="'+CAD+'" stroke-width="1.6"/><text x="250" y="590" text-anchor="middle" fill="'+MOON+'" font-size="21" font-family="JetBrains Mono,monospace">'+esc(L.spec1)+'</text></g>'+
        '<g id="sm-sp2" opacity="0"><rect x="385" y="545" width="230" height="74" rx="16" fill="'+HOT_BG+'" stroke="'+HOT+'" stroke-width="1.8"/><text x="500" y="590" text-anchor="middle" fill="'+HOT_HI+'" font-size="21" font-family="JetBrains Mono,monospace">'+esc(L.spec2)+'</text></g>'+
        '<g id="sm-sp3" opacity="0"><rect x="635" y="545" width="230" height="74" rx="16" fill="'+CAD_BG+'" stroke="'+CAD+'" stroke-width="1.6"/><text x="750" y="590" text-anchor="middle" fill="'+MOON+'" font-size="21" font-family="JetBrains Mono,monospace">'+esc(L.spec3)+'</text></g>'+
        /* Bottom schematic ruler */
        '<g id="sm-ruler" opacity="0">'+
          '<line x1="210" y1="710" x2="790" y2="710" stroke="rgba(56,232,255,.45)" stroke-width="1.6"/>'+
          '<line x1="210" y1="696" x2="210" y2="724" stroke="'+CAD+'" stroke-width="2"/>'+
          '<line x1="790" y1="696" x2="790" y2="724" stroke="'+CAD+'" stroke-width="2"/>'+
          '<circle cx="500" cy="710" r="5" fill="'+HOT+'" filter="url(#sm-glow)"/>'+
          '<text x="500" y="754" text-anchor="middle" fill="'+DUST+'" font-size="18" font-family="Inter,system-ui,sans-serif">mm · tolerances · orientation · material</text>'+
        '</g>'+
      '</g>'+

      /* SCENE 2: Adaptive ("liquid") multi-printer bed morph */
      '<g id="sm-s2" opacity="0">'+
        /* 4 printer pills across the top */
        '<g id="sm-pr0"><rect class="pr-b" x="80" y="138" width="198" height="58" rx="29" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text class="pr-t" x="179" y="174" text-anchor="middle" fill="'+DUST+'" font-size="19" font-family="Inter,system-ui,sans-serif" font-weight="500">'+esc(L.p1)+'</text></g>'+
        '<g id="sm-pr1"><rect class="pr-b" x="294" y="138" width="198" height="58" rx="29" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text class="pr-t" x="393" y="174" text-anchor="middle" fill="'+DUST+'" font-size="19" font-family="Inter,system-ui,sans-serif" font-weight="500">'+esc(L.p2)+'</text></g>'+
        '<g id="sm-pr2"><rect class="pr-b" x="508" y="138" width="198" height="58" rx="29" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text class="pr-t" x="607" y="174" text-anchor="middle" fill="'+DUST+'" font-size="19" font-family="Inter,system-ui,sans-serif" font-weight="500">'+esc(L.p3)+'</text></g>'+
        '<g id="sm-pr3"><rect class="pr-b" x="722" y="138" width="198" height="58" rx="29" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text class="pr-t" x="821" y="174" text-anchor="middle" fill="'+DUST+'" font-size="19" font-family="Inter,system-ui,sans-serif" font-weight="500">'+esc(L.p4)+'</text></g>'+
        /* Morphing isometric build plate */
        '<polygon id="sm-bed-base" fill="rgba(56,232,255,.06)" stroke="'+CAD+'" stroke-width="2.2" stroke-linejoin="round"/>'+
        '<g id="sm-bed-grid">'+bedGrid+'</g>'+
        /* Vertical volume wireframe corners */
        '<line id="sm-vol0" stroke="rgba(255,138,76,.4)" stroke-width="1.4" stroke-dasharray="6 6"/>'+
        '<line id="sm-vol1" stroke="rgba(255,138,76,.4)" stroke-width="1.4" stroke-dasharray="6 6"/>'+
        '<line id="sm-vol2" stroke="rgba(255,138,76,.4)" stroke-width="1.4" stroke-dasharray="6 6"/>'+
        '<line id="sm-vol3" stroke="rgba(255,138,76,.4)" stroke-width="1.4" stroke-dasharray="6 6"/>'+
        '<polygon id="sm-bed-top" fill="none" stroke="'+HOT+'" stroke-width="1.8" stroke-dasharray="8 7" opacity="0.75"/>'+
        /* Active extruder/toolhead indicator pills inside volume */
        '<g id="sm-heads"></g>'+
        /* Live specs strip below plate */
        '<rect x="170" y="758" width="660" height="70" rx="18" fill="'+PANE+'" stroke="'+HOT+'" stroke-width="1.5"/>'+
        '<text id="sm-pr-sub" x="500" y="801" text-anchor="middle" fill="'+MOON+'" font-size="22" font-family="JetBrains Mono,monospace">'+esc(L.p1sub)+'</text>'+
      '</g>'+

      /* SCENE 3: Parametric CAD + Layer-by-layer 3D print + DfAM laser scan */
      '<g id="sm-s3" opacity="0">'+
        /* Left CAD card */
        '<rect x="74" y="195" width="320" height="450" rx="20" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/>'+
        '<rect x="74" y="195" width="320" height="50" rx="20" fill="'+DEEP+'"/>'+
        '<circle cx="104" cy="220" r="5" fill="'+HOT+'"/><circle cx="122" cy="220" r="5" fill="'+CAD+'"/><circle cx="140" cy="220" r="5" fill="'+OK+'"/>'+
        '<text x="164" y="226" fill="'+MOON+'" font-size="17" font-family="JetBrains Mono,monospace">'+esc(L.cadTitle)+'</text>'+
        '<text id="sm-c1" x="100" y="295" fill="'+CAD+'" font-size="18" font-family="JetBrains Mono,monospace" opacity="0">width  = 45;</text>'+
        '<text id="sm-c2" x="100" y="335" fill="'+CAD+'" font-size="18" font-family="JetBrains Mono,monospace" opacity="0">wall   = 2.4;</text>'+
        '<text id="sm-c3" x="100" y="375" fill="'+CAD+'" font-size="18" font-family="JetBrains Mono,monospace" opacity="0">hole_d = 4.3;</text>'+
        '<text id="sm-c4" x="100" y="425" fill="'+HOT_HI+'" font-size="18" font-family="JetBrains Mono,monospace" opacity="0">difference() {</text>'+
        '<text id="sm-c5" x="120" y="463" fill="'+MOON+'" font-size="17" font-family="JetBrains Mono,monospace" opacity="0">flange(width, wall);</text>'+
        '<text id="sm-c6" x="120" y="501" fill="'+MOON+'" font-size="17" font-family="JetBrains Mono,monospace" opacity="0">mount_hole(hole_d);</text>'+
        '<text id="sm-c7" x="100" y="539" fill="'+HOT_HI+'" font-size="18" font-family="JetBrains Mono,monospace" opacity="0">}</text>'+
        '<text id="sm-c8" x="100" y="600" fill="'+OK+'" font-size="16" font-family="JetBrains Mono,monospace" opacity="0">&gt; u1 compile + dfam</text>'+
        /* Right 3D print stage */
        '<rect x="424" y="195" width="502" height="450" rx="20" fill="'+DEEP+'" stroke="'+HAIR+'" stroke-width="1.6"/>'+
        '<polygon id="sm-s3-plate" fill="rgba(56,232,255,.06)" stroke="rgba(56,232,255,.45)" stroke-width="1.5"/>'+
        '<g id="sm-layers">'+layersMarkup+'</g>'+
        /* Nozzle gantry + glowing tip */
        '<g id="sm-nozzle" opacity="0">'+
          '<line id="sm-rail" x1="450" y1="260" x2="900" y2="260" stroke="rgba(255,255,255,.18)" stroke-width="3"/>'+
          '<rect id="sm-head" x="0" y="0" width="28" height="36" rx="6" fill="#23232f" stroke="'+HOT+'" stroke-width="1.8"/>'+
          '<polygon id="sm-tip" fill="'+HOT_HI+'" filter="url(#sm-glow)"/>'+
          '<circle id="sm-dot" r="7" fill="'+HOT+'" filter="url(#sm-glow)"/>'+
        '</g>'+
        /* DfAM Laser scanner beam */
        '<g id="sm-laser" opacity="0">'+
          '<line id="sm-laser-line" x1="458" y1="540" x2="892" y2="540" stroke="'+CAD+'" stroke-width="3" filter="url(#sm-glow)"/>'+
          '<rect id="sm-laser-band" x="458" y="540" width="434" height="34" fill="rgba(56,232,255,.12)"/>'+
        '</g>'+
        /* Bottom DfAM 3 green verification chips */
        '<g id="sm-df1" opacity="0"><rect x="115" y="700" width="234" height="64" rx="32" fill="#102019" stroke="'+OK+'" stroke-width="1.8"/><text x="232" y="740" text-anchor="middle" fill="'+OK+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="600">✓ '+esc(L.dfam1)+'</text></g>'+
        '<g id="sm-df2" opacity="0"><rect x="383" y="700" width="234" height="64" rx="32" fill="#102019" stroke="'+OK+'" stroke-width="1.8"/><text x="500" y="740" text-anchor="middle" fill="'+OK+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="600">✓ '+esc(L.dfam2)+'</text></g>'+
        '<g id="sm-df3" opacity="0"><rect x="651" y="700" width="234" height="64" rx="32" fill="#102019" stroke="'+OK+'" stroke-width="1.8"/><text x="768" y="740" text-anchor="middle" fill="'+OK+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="600">✓ '+esc(L.dfam3)+'</text></g>'+
      '</g>'+

      /* SCENE 4: 3MF package + slicers + 3 Autonomy Levels */
      '<g id="sm-s4" opacity="0">'+
        /* Central 3MF artifact card */
        '<g id="sm-pkg" transform="translate(500 315)">'+
          '<rect x="-250" y="-120" width="500" height="236" rx="26" fill="'+HOT_BG+'" stroke="'+HOT+'" stroke-width="2.2"/>'+
          '<g transform="translate(-176 -52)">'+
            '<polygon points="44,0 88,24 88,72 44,96 0,72 0,24" fill="rgba(255,138,76,.18)" stroke="'+HOT+'" stroke-width="2.4"/>'+
            '<polyline points="0,24 44,48 88,24" fill="none" stroke="'+CAD+'" stroke-width="2"/>'+
            '<line x1="44" y1="48" x2="44" y2="96" stroke="'+HOT_HI+'" stroke-width="2"/>'+
          '</g>'+
          '<text x="-52" y="-18" fill="'+MOON+'" font-size="40" font-family="JetBrains Mono,monospace" font-weight="500">'+esc(L.pkgTitle)+'</text>'+
          '<text x="-52" y="22" fill="'+HOT_HI+'" font-size="21" font-family="Inter,system-ui,sans-serif">'+esc(L.pkgSub)+'</text>'+
          /* 4 color slots T0..T3 */
          '<circle cx="-38" cy="68" r="10" fill="'+HOT+'"/><text x="-20" y="74" fill="'+DUST+'" font-size="16" font-family="JetBrains Mono,monospace">T0</text>'+
          '<circle cx="34" cy="68" r="10" fill="'+CAD+'"/><text x="52" y="74" fill="'+DUST+'" font-size="16" font-family="JetBrains Mono,monospace">T1</text>'+
          '<circle cx="106" cy="68" r="10" fill="'+OK+'"/><text x="124" y="74" fill="'+DUST+'" font-size="16" font-family="JetBrains Mono,monospace">T2</text>'+
          '<circle cx="178" cy="68" r="10" fill="'+RAW+'"/><text x="196" y="74" fill="'+DUST+'" font-size="16" font-family="JetBrains Mono,monospace">T3</text>'+
        '</g>'+
        /* Slicer chips row */
        '<g id="sm-slicers" opacity="0">'+
          '<rect x="78" y="485" width="180" height="46" rx="23" fill="'+PANE+'" stroke="'+CAD+'" stroke-width="1.3"/><text x="168" y="514" text-anchor="middle" fill="'+MOON+'" font-size="16" font-family="Inter,system-ui,sans-serif">Snapmaker Orca</text>'+
          '<rect x="274" y="485" width="142" height="46" rx="23" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.3"/><text x="345" y="514" text-anchor="middle" fill="'+MOON+'" font-size="16" font-family="Inter,system-ui,sans-serif">OrcaSlicer</text>'+
          '<rect x="432" y="485" width="166" height="46" rx="23" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.3"/><text x="515" y="514" text-anchor="middle" fill="'+MOON+'" font-size="16" font-family="Inter,system-ui,sans-serif">Bambu Studio</text>'+
          '<rect x="614" y="485" width="150" height="46" rx="23" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.3"/><text x="689" y="514" text-anchor="middle" fill="'+MOON+'" font-size="16" font-family="Inter,system-ui,sans-serif">PrusaSlicer</text>'+
          '<rect x="780" y="485" width="142" height="46" rx="23" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.3"/><text x="851" y="514" text-anchor="middle" fill="'+MOON+'" font-size="16" font-family="Inter,system-ui,sans-serif">Cura</text>'+
        '</g>'+
        /* 3 Autonomy level cards */
        '<g id="sm-lv0" opacity="0"><rect class="lv-b" x="90" y="592" width="256" height="148" rx="20" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text x="118" y="642" fill="'+HOT+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="600">'+esc(L.l0)+'</text><text x="118" y="684" fill="'+DUST+'" font-size="17" font-family="Inter,system-ui,sans-serif">'+esc(L.l0a)+'</text><text x="118" y="712" fill="'+DUST+'" font-size="17" font-family="Inter,system-ui,sans-serif">'+esc(L.l0b)+'</text></g>'+
        '<g id="sm-lv1" opacity="0"><rect class="lv-b" x="372" y="592" width="256" height="148" rx="20" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text x="400" y="642" fill="'+CAD+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="600">'+esc(L.l1)+'</text><text x="400" y="684" fill="'+DUST+'" font-size="17" font-family="Inter,system-ui,sans-serif">'+esc(L.l1a)+'</text><text x="400" y="712" fill="'+DUST+'" font-size="17" font-family="Inter,system-ui,sans-serif">'+esc(L.l1b)+'</text></g>'+
        '<g id="sm-lv2" opacity="0"><rect class="lv-b" x="654" y="592" width="256" height="148" rx="20" fill="'+PANE+'" stroke="'+HAIR+'" stroke-width="1.6"/><text x="682" y="642" fill="'+OK+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="600">'+esc(L.l2)+'</text><text x="682" y="684" fill="'+DUST+'" font-size="17" font-family="Inter,system-ui,sans-serif">'+esc(L.l2a)+'</text><text x="682" y="712" fill="'+DUST+'" font-size="17" font-family="Inter,system-ui,sans-serif">'+esc(L.l2b)+'</text></g>'+
      '</g>'+

      /* SCENE 5: Safety shield + brand end card */
      '<g id="sm-s5" opacity="0">'+
        '<rect x="498" y="130" width="4" height="740" fill="url(#sm-axis-g)" opacity="0.75"/>'+
        '<g id="sm-s5-pills">'+
          '<rect x="115" y="218" width="335" height="64" rx="32" fill="'+PANE+'" stroke="'+HOT+'" stroke-width="1.7"/>'+
          '<text x="282" y="257" text-anchor="middle" fill="'+MOON+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="500">'+esc(L.safe1)+'</text>'+
          '<rect x="550" y="218" width="335" height="64" rx="32" fill="#102019" stroke="'+OK+'" stroke-width="1.7"/>'+
          '<text x="717" y="257" text-anchor="middle" fill="'+OK+'" font-size="21" font-family="Inter,system-ui,sans-serif" font-weight="500">'+esc(L.safe2)+'</text>'+
        '</g>'+
        '<g id="sm-end-mark">'+MARK(500,458,4.2)+'</g>'+
        '<text id="sm-end-l" x="462" y="638" text-anchor="end" fill="'+CAD+'" font-size="60" font-family="Newsreader,Georgia,serif" font-style="italic">'+esc(L.left)+'</text>'+
        '<text id="sm-end-r" x="538" y="638" text-anchor="start" fill="'+MOON+'" font-size="60" font-family="Newsreader,Georgia,serif" font-weight="500">'+esc(L.right)+'</text>'+
        '<g id="sm-end-b"><rect x="330" y="694" width="340" height="50" rx="25" fill="'+BG+'" stroke="rgba(255,138,76,.4)" stroke-width="1.4"/><text x="500" y="727" text-anchor="middle" fill="'+HOT+'" font-size="24" font-family="JetBrains Mono,monospace">snapmaker_AI_Agent</text></g>'+
      '</g>';

    stage.innerHTML='';
    stage.appendChild(svg);

    var $=function(id){return svg.querySelector('#'+id)};
    var s1=$('sm-s1'), s2=$('sm-s2'), s3=$('sm-s3'), s4=$('sm-s4'), s5=$('sm-s5');
    var prEls=[0,1,2,3].map(function(i){return $('sm-pr'+i)});
    var prSpecs=[
      {w:175,d:175,h:145,heads:4,sub:L.p1sub},
      {w:162,d:162,h:140,heads:4,sub:L.p2sub},
      {w:158,d:134,h:126,heads:1,sub:L.p3sub},
      {w:194,d:194,h:162,heads:1,sub:L.p4sub}
    ];

    var fadeScene=function(t,a,b){
      var fin=ease(ramp(t,a,a+0.42)), fout=b<T?1-ease(ramp(t,b-0.4,b)):1;
      return clamp(fin*fout);
    };

    var activeStep=function(t){
      for(var i=STEPS.length-1;i>=0;i--) if(t>=STEPS[i]) return i;
      return 0;
    };

    var syncUI=function(st){
      btns.forEach(function(b,i){b.classList.toggle('on',i===Math.min(st,4))});
      caps.forEach(function(c,i){c.classList.toggle('on',i===st)});
    };

    function draw(t){
      t=((t%T)+T)%T;
      var st=activeStep(t);
      syncUI(st);

      /* Scene 1: 0 .. 3.8 */
      var o1=fadeScene(t,0,3.8);
      s1.setAttribute('opacity',o1.toFixed(3));
      if(o1>0.01){
        var pLine=easeOut(ramp(t,0.45,1.45));
        $('sm-s1-l1').setAttribute('stroke-dashoffset',(1-pLine).toFixed(3));
        $('sm-s1-l2').setAttribute('stroke-dashoffset',(1-pLine).toFixed(3));
        $('sm-s1-l3').setAttribute('stroke-dashoffset',(1-pLine).toFixed(3));
        ['sm-sp1','sm-sp2','sm-sp3'].forEach(function(id,i){
          var p=easeOut(ramp(t,1.1+i*0.28,1.7+i*0.28));
          var el=$(id);
          el.setAttribute('opacity',p.toFixed(3));
          el.setAttribute('transform','translate(0 '+(18*(1-p)).toFixed(1)+')');
        });
        $('sm-ruler').setAttribute('opacity',easeOut(ramp(t,2.05,2.75)).toFixed(3));
      }

      /* Scene 2: 3.8 .. 7.8 */
      var o2=fadeScene(t,3.8,7.8);
      s2.setAttribute('opacity',o2.toFixed(3));
      if(o2>0.01){
        var u2=clamp((t-3.8)/3.7);
        var fidx=u2*3.999, idx=Math.min(3,Math.floor(fidx)), nextIdx=Math.min(3,idx+1), frac=ease(clamp((fidx-idx-0.55)/0.45));
        var cur=prSpecs[idx], nxt=prSpecs[nextIdx];
        var bw=cur.w+(nxt.w-cur.w)*frac, bd=cur.d+(nxt.d-cur.d)*frac, bh=cur.h+(nxt.h-cur.h)*frac;
        var ang=0.58+Math.sin(t*0.75)*0.12, cx=500, cy=560;
        var c0=isoProj(cx,cy,-bw,-bd,0,ang), c1=isoProj(cx,cy,bw,-bd,0,ang), c2=isoProj(cx,cy,bw,bd,0,ang), c3=isoProj(cx,cy,-bw,bd,0,ang);
        var t0=isoProj(cx,cy,-bw,-bd,bh,ang), t1=isoProj(cx,cy,bw,-bd,bh,ang), t2=isoProj(cx,cy,bw,bd,bh,ang), t3=isoProj(cx,cy,-bw,bd,bh,ang);
        $('sm-bed-base').setAttribute('points',polyStr([c0,c1,c2,c3]));
        $('sm-bed-top').setAttribute('points',polyStr([t0,t1,t2,t3]));
        var cols=[[c0,t0],[c1,t1],[c2,t2],[c3,t3]];
        for(var k=0;k<4;k++){
          var vl=$('sm-vol'+k);
          vl.setAttribute('x1',cols[k][0][0].toFixed(1));vl.setAttribute('y1',cols[k][0][1].toFixed(1));
          vl.setAttribute('x2',cols[k][1][0].toFixed(1));vl.setAttribute('y2',cols[k][1][1].toFixed(1));
        }
        for(var g=-4;g<=4;g++){
          var f=g/4;
          var a1=isoProj(cx,cy,f*bw,-bd,0,ang), a2=isoProj(cx,cy,f*bw,bd,0,ang);
          var b1=isoProj(cx,cy,-bw,f*bd,0,ang), b2=isoProj(cx,cy,bw,f*bd,0,ang);
          var gx=$('sm-gx-'+(g+4)), gy=$('sm-gy-'+(g+4));
          gx.setAttribute('x1',a1[0].toFixed(1));gx.setAttribute('y1',a1[1].toFixed(1));gx.setAttribute('x2',a2[0].toFixed(1));gx.setAttribute('y2',a2[1].toFixed(1));
          gy.setAttribute('x1',b1[0].toFixed(1));gy.setAttribute('y1',b1[1].toFixed(1));gy.setAttribute('x2',b2[0].toFixed(1));gy.setAttribute('y2',b2[1].toFixed(1));
        }
        prEls.forEach(function(el,i){
          var on=i===idx;
          el.querySelector('.pr-b').setAttribute('stroke',on?HOT:HAIR);
          el.querySelector('.pr-b').setAttribute('fill',on?HOT_BG:PANE);
          el.querySelector('.pr-t').setAttribute('fill',on?MOON:DUST);
        });
        $('sm-pr-sub').textContent=cur.sub;
        /* Toolhead / slot indicator dots floating above plate */
        var hc=cur.heads, hhtml='', colsH=[HOT,CAD,OK,RAW];
        for(var hi=0;hi<hc;hi++){
          var hx=(hi-(hc-1)/2)*42;
          var hp=isoProj(cx,cy,hx,0,bh+18,ang);
          hhtml+='<circle cx="'+hp[0].toFixed(1)+'" cy="'+hp[1].toFixed(1)+'" r="9" fill="'+colsH[hi]+'" filter="url(#sm-glow)"/>';
        }
        $('sm-heads').innerHTML=hhtml;
      }

      /* Scene 3: 7.8 .. 12.2 */
      var o3=fadeScene(t,7.8,12.2);
      s3.setAttribute('opacity',o3.toFixed(3));
      if(o3>0.01){
        for(var ci=1;ci<=8;ci++){
          $('sm-c'+ci).setAttribute('opacity',easeOut(ramp(t,7.95+(ci-1)*0.18,8.25+(ci-1)*0.18)).toFixed(3));
        }
        var cx3=675, cy3=536, ang3=0.42+(t-7.8)*0.22;
        var p0=isoProj(cx3,cy3,-135,-135,0,ang3), p1=isoProj(cx3,cy3,135,-135,0,ang3), p2=isoProj(cx3,cy3,135,135,0,ang3), p3=isoProj(cx3,cy3,-135,135,0,ang3);
        $('sm-s3-plate').setAttribute('points',polyStr([p0,p1,p2,p3]));

        var buildU=clamp((t-8.1)/2.35), activeLayers=buildU*14;
        var scanU=ramp(t,10.35,11.65);
        for(var li=0;li<14;li++){
          var lo=$('sm-lo-'+li), lii=$('sm-li-'+li);
          if(li<=activeLayers){
            var lz=li*12.5;
            var rOut=li<3?108:(li<10?82:96);
            var rIn=li<3?42:48;
            var ptsO=ringPts(cx3,cy3,rOut,lz,ang3,8);
            var ptsI=ringPts(cx3,cy3,rIn,lz,ang3,8);
            var scanned=scanU>0 && (li/14)<=scanU;
            lo.setAttribute('points',polyStr(ptsO));
            lii.setAttribute('points',polyStr(ptsI));
            var op=clamp(activeLayers-li);
            lo.setAttribute('opacity',(0.25+0.72*op).toFixed(3));
            lii.setAttribute('opacity',(0.4*op).toFixed(3));
            lo.setAttribute('stroke',scanned?OK:(li>=Math.floor(activeLayers)-1?HOT_HI:HOT));
            lo.setAttribute('fill',scanned?'rgba(52,245,168,.12)':'rgba(255,138,76,.14)');
          }else{
            lo.setAttribute('opacity','0'); lii.setAttribute('opacity','0');
          }
        }
        var noz=$('sm-nozzle');
        if(buildU>0.01 && buildU<1){
          noz.setAttribute('opacity','1');
          var curL=Math.min(13,Math.floor(activeLayers)), sub=activeLayers-curL;
          var rCur=curL<3?108:(curL<10?82:96);
          var na=sub*Math.PI*2;
          var np=isoProj(cx3,cy3,Math.cos(na)*rCur,Math.sin(na)*rCur,curL*12.5,ang3);
          $('sm-rail').setAttribute('y1',(np[1]-48).toFixed(1));
          $('sm-rail').setAttribute('y2',(np[1]-48).toFixed(1));
          $('sm-head').setAttribute('x',(np[0]-14).toFixed(1));
          $('sm-head').setAttribute('y',(np[1]-54).toFixed(1));
          $('sm-tip').setAttribute('points',(np[0]-7).toFixed(1)+','+(np[1]-18).toFixed(1)+' '+(np[0]+7).toFixed(1)+','+(np[1]-18).toFixed(1)+' '+np[0].toFixed(1)+','+np[1].toFixed(1));
          $('sm-dot').setAttribute('cx',np[0].toFixed(1));
          $('sm-dot').setAttribute('cy',np[1].toFixed(1));
        }else{
          noz.setAttribute('opacity','0');
        }
        var las=$('sm-laser');
        if(scanU>0 && scanU<1){
          var ly=560-scanU*245;
          las.setAttribute('opacity','1');
          $('sm-laser-line').setAttribute('y1',ly.toFixed(1));
          $('sm-laser-line').setAttribute('y2',ly.toFixed(1));
          $('sm-laser-band').setAttribute('y',ly.toFixed(1));
        }else{
          las.setAttribute('opacity','0');
        }
        ['sm-df1','sm-df2','sm-df3'].forEach(function(id,i){
          var p=back(ramp(t,10.6+i*0.26,11.15+i*0.26));
          var el=$(id);
          el.setAttribute('opacity',clamp(p).toFixed(3));
          el.setAttribute('transform','translate(0 '+(16*(1-p)).toFixed(1)+')');
        });
      }

      /* Scene 4: 12.2 .. 16.0 */
      var o4=fadeScene(t,12.2,16.0);
      s4.setAttribute('opacity',o4.toFixed(3));
      if(o4>0.01){
        var p4=back(ramp(t,12.25,13.0));
        $('sm-pkg').setAttribute('transform','translate(500 315) scale('+(0.86+0.14*p4).toFixed(3)+')');
        $('sm-slicers').setAttribute('opacity',easeOut(ramp(t,12.75,13.35)).toFixed(3));
        var lvFocus=Math.min(2,Math.floor(clamp((t-13.2)/2.3)*3));
        ['sm-lv0','sm-lv1','sm-lv2'].forEach(function(id,i){
          var p=easeOut(ramp(t,13.05+i*0.28,13.65+i*0.28));
          var el=$(id);
          el.setAttribute('opacity',p.toFixed(3));
          el.setAttribute('transform','translate(0 '+(18*(1-p)).toFixed(1)+')');
          var col=i===0?HOT:(i===1?CAD:OK);
          el.querySelector('.lv-b').setAttribute('stroke',i===lvFocus?col:HAIR);
        });
      }

      /* Scene 5: 16.0 .. 19.5 */
      var o5=fadeScene(t,16.0,19.5);
      s5.setAttribute('opacity',o5.toFixed(3));
      if(o5>0.01){
        $('sm-s5-pills').setAttribute('opacity',easeOut(ramp(t,16.1,16.75)).toFixed(3));
        var pm=back(ramp(t,16.5,17.4));
        $('sm-end-mark').setAttribute('opacity',clamp(pm).toFixed(3));
        var pt=easeOut(ramp(t,17.2,18.0));
        $('sm-end-l').setAttribute('opacity',pt.toFixed(3));
        $('sm-end-r').setAttribute('opacity',pt.toFixed(3));
        $('sm-end-b').setAttribute('opacity',easeOut(ramp(t,17.7,18.4)).toFixed(3));
      }
    }

    /* Playback controller identical in API to SSFilm / PLFilm */
    var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var curT=0, playing=!reduce, raf=0, last=0, visible=true;
    var setPlayLabel=function(){
      if(!playBtn)return;
      var lab=playBtn.querySelector('.lab')||playBtn;
      lab.textContent=playing?playBtn.dataset.pause:playBtn.dataset.play;
      playBtn.setAttribute('aria-pressed',String(!playing));
    };
    var tick=function(now){
      raf=0;
      if(!playing||!visible){last=0;return}
      if(last) curT=(curT+Math.min(0.05,(now-last)/1000))%T;
      last=now;
      draw(curT);
      raf=requestAnimationFrame(tick);
    };
    var start=function(){if(!raf&&playing&&visible){last=0;raf=requestAnimationFrame(tick)}};

    btns.forEach(function(b,i){
      b.addEventListener('click',function(){curT=STEPS[i]+0.5;draw(curT)});
    });
    if(playBtn){
      playBtn.addEventListener('click',function(){
        playing=!playing; setPlayLabel();
        if(playing) start();
      });
    }
    if(reduce){
      host.classList.add('still');
      curT=10.8; draw(curT);
    }else{
      setPlayLabel();
      draw(0);
      if('IntersectionObserver' in window){
        new IntersectionObserver(function(es){
          visible=es[0].isIntersecting;
          if(visible) start();
        },{threshold:0.05}).observe(host);
      }
      start();
    }

    return {
      duration:T,
      seek:function(sec){playing=false;setPlayLabel();curT=sec;draw(sec)}
    };
  }

  window.SMFilm=make;
})();
