// 동그라미 안의 웃는 얼굴. 시작 전에는 편안한 눈, 마친 뒤(happy)에는 활짝 웃는 눈이다.
// 장식이라 화면 읽기에서는 숨긴다.
export function CalmFace({ happy = false }: { happy?: boolean }) {
  return (
    <svg
      className={happy ? "calm-face happy" : "calm-face"}
      viewBox="230 235 565 565"
      aria-hidden="true"
    >
      <path
        className="calm-face-skin"
        d="M510 243C560 242 605 248 642 263C690 288 728 312 750 345C778 390 784 440 784 500C785 565 778 620 758 665C732 715 690 743 638 759C590 782 545 789 495 788C435 787 392 778 350 756C300 728 270 690 253 642C238 595 237 545 241 502C245 440 258 390 287 350C310 312 332 287 370 272C410 250 460 243 510 243Z"
      />
      <g className="calm-face-cheek">
        <circle cx={happy ? 341 : 362} cy={happy ? 413 : 451} r="29" />
        <circle cx={happy ? 683 : 658} cy={happy ? 436 : 440} r="29" />
      </g>
      <path
        className="calm-face-line"
        d={
          happy
            ? "M408 405C416 372 431 352 450 352C467 352 479 372 479 399M551 398C561 368 575 347 593 347C609 347 620 368 623 394M411 434C430 475 474 497 522 497C570 497 604 470 619 427"
            : "M401 390C412 447 462 445 478 386M542 386C562 437 597 434 620 382M420 468C462 555 540 552 590 461"
        }
      />
    </svg>
  );
}
