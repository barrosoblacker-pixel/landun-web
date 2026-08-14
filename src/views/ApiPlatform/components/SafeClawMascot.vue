<template>
  <svg class="safe-claw-mascot" viewBox="0 0 160 160" role="img" aria-label="SafeClaw">
    <defs>
      <linearGradient id="safeClawMascotCoral" x1="38" x2="122" y1="48" y2="126" gradientUnits="userSpaceOnUse">
        <stop stop-color="#ff8467" />
        <stop offset="0.55" stop-color="#f4493e" />
        <stop offset="1" stop-color="#bf2430" />
      </linearGradient>
      <linearGradient id="safeClawMascotHelmet" x1="54" x2="106" y1="29" y2="72" gradientUnits="userSpaceOnUse">
        <stop stop-color="#ffe277" />
        <stop offset="0.5" stop-color="#ffc43d" />
        <stop offset="1" stop-color="#f59e0b" />
      </linearGradient>
      <linearGradient id="safeClawMascotTeal" x1="57" x2="103" y1="78" y2="107" gradientUnits="userSpaceOnUse">
        <stop stop-color="#36d6c8" />
        <stop offset="1" stop-color="#1579ff" />
      </linearGradient>
      <filter id="safeClawMascotSoftShadow" x="-20%" y="-20%" width="140%" height="150%">
        <feDropShadow dx="0" dy="12" stdDeviation="9" flood-color="#0f2540" flood-opacity="0.18" />
      </filter>
    </defs>

    <ellipse class="safe-claw-mascot__shadow" cx="80" cy="128" rx="39" ry="8" />
    <circle class="safe-claw-mascot__scan" cx="80" cy="88" r="52" fill="none" stroke="#26c6da" stroke-width="2" />

    <g class="safe-claw-mascot__body">
      <g class="safe-claw-mascot__claw safe-claw-mascot__claw--left">
        <path d="M59 89 C48 80 34 82 29 93 C38 99 51 98 60 91 Z" fill="#f4493e" />
        <path d="M52 86 C43 76 33 75 26 84 C34 91 44 93 55 90 Z" fill="#ff8068" />
        <path d="M55 91 C46 95 40 102 39 112 C50 112 59 102 62 92 Z" fill="#e43d43" />
        <path d="M34 91 C41 96 52 96 60 91" fill="none" stroke="#ffc3b8" stroke-linecap="round" stroke-width="3" opacity="0.72" />
      </g>

      <g class="safe-claw-mascot__claw safe-claw-mascot__claw--right">
        <path d="M101 89 C112 80 126 82 131 93 C122 99 109 98 100 91 Z" fill="#f4493e" />
        <path d="M108 86 C117 76 127 75 134 84 C126 91 116 93 105 90 Z" fill="#ff8068" />
        <path d="M105 91 C114 95 120 102 121 112 C110 112 101 102 98 92 Z" fill="#e43d43" />
        <path d="M126 91 C119 96 108 96 100 91" fill="none" stroke="#ffc3b8" stroke-linecap="round" stroke-width="3" opacity="0.72" />
      </g>

      <path d="M45 93 C45 67 60 51 80 51 C100 51 115 67 115 93 C115 118 101 130 80 130 C59 130 45 118 45 93 Z" fill="#f4493e" />
      <path d="M55 94 C55 76 65 64 80 64 C95 64 105 76 105 94 C105 111 96 121 80 121 C64 121 55 111 55 94 Z" fill="#ff927c" opacity="0.45" />
      <circle cx="59" cy="98" r="5" fill="#ffb6a8" opacity="0.78" />
      <circle cx="101" cy="98" r="5" fill="#ffb6a8" opacity="0.78" />

      <g class="safe-claw-mascot__helmet">
        <path d="M53 60 C55 42 66 33 80 33 C94 33 105 42 107 60 Z" fill="#ffc43d" />
        <path d="M50 59 H110 C114 59 117 61 117 64 V66 C117 68 114 70 111 70 H49 C46 70 43 68 43 66 V64 C43 61 46 59 50 59 Z" fill="#f59e0b" />
        <path d="M80 35 V59" fill="none" stroke="#fff2a8" stroke-linecap="round" stroke-width="5" opacity="0.86" />
        <path d="M62 57 C66 47 72 41 80 40 C88 41 94 47 98 57" fill="none" stroke="#d97706" stroke-linecap="round" stroke-width="3" opacity="0.42" />
        <path d="M55 63 H105" fill="none" stroke="#fff0a6" stroke-linecap="round" stroke-width="3" opacity="0.72" />
      </g>

      <g>
        <ellipse cx="67" cy="84" rx="11" ry="12" fill="#fff" />
        <ellipse cx="93" cy="84" rx="11" ry="12" fill="#fff" />
        <circle class="safe-claw-mascot__eye" cx="69" cy="85" r="5" fill="#172a46" />
        <circle class="safe-claw-mascot__eye" cx="95" cy="85" r="5" fill="#172a46" />
        <circle cx="71.5" cy="82" r="1.9" fill="#fff" />
        <circle cx="97.5" cy="82" r="1.9" fill="#fff" />
        <path d="M58 75 C62 72 66 71 71 73" fill="none" stroke="#8c2430" stroke-linecap="round" stroke-width="3" opacity="0.38" />
        <path d="M102 75 C98 72 94 71 89 73" fill="none" stroke="#8c2430" stroke-linecap="round" stroke-width="3" opacity="0.38" />
      </g>

      <path d="M71 99 C75 104 85 104 89 99" fill="none" stroke="#721b28" stroke-linecap="round" stroke-width="4" />
      <path d="M80 110 L88 119 H72 Z" fill="#1579ff" opacity="0.92" />
      <path d="M72 118 H88" fill="none" stroke="#dffbff" stroke-linecap="round" stroke-width="3" opacity="0.9" />
    </g>
  </svg>
</template>

<style scoped lang="scss">
.safe-claw-mascot {
  width: 100%;
  height: 100%;
  display: block;
  overflow: visible;
}

.safe-claw-mascot__shadow {
  fill: rgba(14, 35, 62, 0.16);
  transform-origin: 80px 130px;
  animation: safe-claw-mascot-shadow 2.4s ease-in-out infinite;
}

.safe-claw-mascot__body {
  transform-origin: 80px 90px;
  animation: safe-claw-mascot-bob 2.4s ease-in-out infinite;
  filter: drop-shadow(0 12px 9px rgba(15, 37, 64, 0.1));
}

.safe-claw-mascot__claw--left {
  transform-origin: 58px 86px;
  animation: safe-claw-mascot-claw-left 1.9s ease-in-out infinite;
}

.safe-claw-mascot__claw--right {
  transform-origin: 102px 86px;
  animation: safe-claw-mascot-claw-right 1.9s ease-in-out infinite;
}

.safe-claw-mascot__helmet {
  transform-origin: 80px 49px;
  animation: safe-claw-mascot-helmet 2.4s ease-in-out infinite;
}

.safe-claw-mascot__eye {
  transform-origin: center;
  animation: safe-claw-mascot-eye 3.2s ease-in-out infinite;
}

.safe-claw-mascot__scan {
  opacity: 0;
  transform-origin: 80px 88px;
  animation: safe-claw-mascot-scan 2.6s ease-in-out infinite;
}

@keyframes safe-claw-mascot-bob {
  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-4px);
  }
}

@keyframes safe-claw-mascot-shadow {
  0%,
  100% {
    opacity: 0.7;
    transform: scaleX(1);
  }

  50% {
    opacity: 0.38;
    transform: scaleX(0.86);
  }
}

@keyframes safe-claw-mascot-claw-left {
  0%,
  100% {
    transform: rotate(0deg);
  }

  50% {
    transform: rotate(-8deg) translateY(-1px);
  }
}

@keyframes safe-claw-mascot-claw-right {
  0%,
  100% {
    transform: rotate(0deg);
  }

  50% {
    transform: rotate(8deg) translateY(-1px);
  }
}

@keyframes safe-claw-mascot-helmet {
  0%,
  100% {
    transform: translateY(0) rotate(0deg);
  }

  50% {
    transform: translateY(-2px) rotate(1deg);
  }
}

@keyframes safe-claw-mascot-eye {
  0%,
  92%,
  100% {
    transform: scaleY(1);
  }

  95% {
    transform: scaleY(0.18);
  }
}

@keyframes safe-claw-mascot-scan {
  0% {
    opacity: 0;
    transform: scale(0.72);
  }

  38% {
    opacity: 0.65;
  }

  100% {
    opacity: 0;
    transform: scale(1.15);
  }
}
</style>
