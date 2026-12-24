// 시작 전 동그라미 안의 편안하게 웃는 얼굴. 장식이라 화면 읽기에서는 숨긴다.
export function CalmFace() {
  return (
    <svg className="calm-face" viewBox="230 235 565 565" aria-hidden="true">
      <path
        className="calm-face-skin"
        d="M510 243C560 242 605 248 642 263C690 288 728 312 750 345C778 390 784 440 784 500C785 565 778 620 758 665C732 715 690 743 638 759C590 782 545 789 495 788C435 787 392 778 350 756C300 728 270 690 253 642C238 595 237 545 241 502C245 440 258 390 287 350C310 312 332 287 370 272C410 250 460 243 510 243Z"
      />
      <g className="calm-face-cheek">
        <circle cx="362" cy="451" r="28" />
        <circle cx="658" cy="440" r="29" />
      </g>
      <path
        className="calm-face-line"
        d="M401 390C412 447 462 445 478 386M542 386C562 437 597 434 620 382M420 468C462 555 540 552 590 461"
      />
    </svg>
  );
}
