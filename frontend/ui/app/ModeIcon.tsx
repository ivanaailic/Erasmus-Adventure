// Preproste črtne ikone načinov igre (24 × 24), barva pride iz currentColor
const ICON_PATHS = {
  // Kartografski znak za glavno mesto: krog s piko
  capital: (
    <>
      <circle cx="12" cy="12" r="8" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  // Zložen zemljevid
  countries: (
    <>
      <path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20Z" />
      <path d="M9 4v13.5M15 6.5V20" />
    </>
  ),
  // Štoparica
  stopwatch: (
    <>
      <circle cx="12" cy="13.5" r="7.5" />
      <path d="M12 10v3.5l2.5 2M9.5 3h5M12 3v3" />
    </>
  ),
  // Stavbe
  towns: (
    <>
      <path d="M3 21h18M5 21V9l6-3v15M11 21V11h8v10" />
      <path d="M14 14h2M14 17h2M8 11h.01M8 14h.01M8 17h.01" />
    </>
  ),
  // Otok nad valovi
  island: (
    <>
      <path d="M5 15c1.5-3.5 4.5-5.5 7-5.5s5.5 2 7 5.5" />
      <path d="M3 19c1.5 0 2-1 3.5-1S8.5 19 10 19s2-1 3.5-1 2 1 3.5 1 2-1 3.5-1" />
    </>
  ),
  // Peščena ura za časovni izziv
  hourglass: (
    <>
      <path d="M6 3h12M6 21h12" />
      <path d="M7 3c0 4.5 5 6 5 9s-5 4.5-5 9M17 3c0 4.5-5 6-5 9s5 4.5 5 9" />
    </>
  ),
  // Slušalke za poslušanje opisov
  headphones: (
    <>
      <path d="M4 16v-3a8 8 0 0 1 16 0v3" />
      <path d="M4 14.5h3v6H5.5A1.5 1.5 0 0 1 4 19ZM20 14.5h-3v6h1.5A1.5 1.5 0 0 0 20 19Z" />
    </>
  ),
  // Odprta knjiga za branje opisov
  book: (
    <>
      <path d="M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5Z" />
      <path d="M12 6.5v13" />
    </>
  ),
  // Vrstice besed za sestavljanje povedi
  sentence: <path d="M4 7h6M13 7h7M4 12h9M16 12h4M4 17h4M11 17h6" />,
  // Mikrofon za vajo izgovarjave
  microphone: (
    <>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3" />
    </>
  ),
  // Kaplja vode
  lake: <path d="M12 3.5s6 6.4 6 10.5a6 6 0 0 1-12 0c0-4.1 6-10.5 6-10.5Z" />,
};

export type ModeIconName = keyof typeof ICON_PATHS;

const ModeIcon = ({ name }: { name: ModeIconName }) => (
  <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24">
    {ICON_PATHS[name]}
  </svg>
);

export default ModeIcon;
