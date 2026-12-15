import React from 'react';

const Pins = () => (
  <>
    <span className="rb-pin tl" />
    <span className="rb-pin tr" />
    <span className="rb-pin bl" />
    <span className="rb-pin br" />
  </>
);

// Kecilkan nombor kalau bib panjang
const fit = (text, max) => ({ fontSize: `${Math.min(max, Math.round(110 / Math.max(1, String(text).length)))}cqw` });

/* Warna bib biasa ikut jarak + jantina. Tukar kod warna di sini kalau nak. */
const BIB_COLORS = {
  '6-male': '#1565d8', // biru
  '6-female': '#d6247a', // merah jambu
  '12-male': '#d32020', // merah
  '12-female': '#7a2fc0', // ungu
};
const DEFAULT_COLOR = '#0b6b43'; // jantina tak dapat dikenal pasti

/** Jantina: pilihan pendaftaran diutamakan, kemudian label kategori, kemudian digit akhir MyKad. */
export function getBibColor({ category, bibCategory, icNumber, gender }) {
  const label = String(bibCategory || '').toLowerCase();
  const selected = String(gender || '').trim().toLowerCase();
  const ic = String(icNumber || '').replace(/[-\s]/g, '');
  let resolved = '';
  if (selected.startsWith('f')) resolved = 'female';
  else if (selected.startsWith('m')) resolved = 'male';
  else if (/women|female|wanita|perempuan|girls/.test(label)) resolved = 'female';
  else if (/\b(men|male|lelaki|boys)\b/.test(label)) resolved = 'male';
  else if (/^\d{12}$/.test(ic)) resolved = Number(ic[11]) % 2 ? 'male' : 'female';
  return BIB_COLORS[`${parseInt(category, 10)}-${resolved}`] || DEFAULT_COLOR;
}

/** Bib pelari biasa (Normal & Elite). */
export function RunnerBib({ number, name, category, flagOff, distance, year = 2027, color = DEFAULT_COLOR }) {
  return (
    <span className="rb rb-runner" style={{ '--cat': color }}>
      <Pins />
      <span className="rb-head">
        <span className="rb-logo">
          <span>Penang</span>
          <b>Ferry</b>
          <span>
            Run <i>{year}</i>
          </span>
        </span>
        <span className="rb-flag">
          <span>Flag off time</span>
          <b>{flagOff || 'TBA'}</b>
          <span>{distance} Run</span>
        </span>
      </span>
      <span className="rb-panel">
        <span className="rb-cat">{category}</span>
        <span className="rb-no" style={fit(number, 17)}>{number}</span>
        <span className="rb-name">{name}</span>
      </span>
      <span className="rb-foot">
        {/* Letak jalur logo penaja di public/bib-sponsors.png */}
        <img src="/bib-sponsors.png" alt="" onError={(e) => { e.currentTarget.style.visibility = 'hidden'; }} />
        <span>
          Finisher
          <br />
          Medal
        </span>
      </span>
    </span>
  );
}

/** Bib VIP: susunan sama macam bib biasa, tapi hitam-zamrud dengan panel emas. */
export function VipBib({ number, name, distance, flagOff, year = 2027 }) {
  return (
    <span className="rb rb-vip">
      <Pins />
      <span className="rb-head">
        <span className="rb-logo">
          <span>Penang</span>
          <b>Ferry</b>
          <span>
            Run <i>{year}</i>
          </span>
        </span>
        <span className="rb-flag">
          <span>Flag off time</span>
          <b>{flagOff || 'TBA'}</b>
          <span>{distance} Run</span>
        </span>
      </span>
      <span className="rb-panel">
        <span className="rb-cat">{distance}</span>
        <span className="rb-no" style={fit(number, 17)}>{number}</span>
        <span className="rb-name">{name}</span>
      </span>
      <span className="rb-vipline">
        <span />
        VIP
        <span />
      </span>
    </span>
  );
}
