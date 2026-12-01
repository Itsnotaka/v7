import Link from "next/link";

/**
 * The MCFU block, top left on every page, back to the sheet. The four letters are Geist Serif
 * Square's own outlines, drawn as paths so no page has to load the font for them.
 */
export function Monogram() {
  return (
    <Link
      href="/"
      aria-label="Min Chun Fu, back to the sheet"
      className="fixed top-5 left-5 z-30 block size-10.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-journey-ink lg:top-8 lg:left-8"
    >
      <svg aria-hidden="true" viewBox="0 0 42 42" className="size-full">
        <rect width="42" height="42" className="fill-black" />
        <g className="fill-journey-ink">
          <path
            d="M212 710 428 163 642 710H832V704L769 668Q757 661 752.5 655.0Q748 649 748 635V75Q748 62 752.5 55.5Q757 49 769 42L832 6V0H570V6L633 42Q645 49 649.5 55.5Q654 62 654 75V644L402 0H389L139 627V75Q139 62 143.5 55.5Q148 49 160 42L223 6V0H20V6L83 42Q95 49 99.5 55.5Q104 62 104 75V635Q104 649 99.5 655.0Q95 661 83 668L20 704V710Z"
            transform="translate(4.60 19.50) scale(0.02 -0.02)"
          />
          <path
            d="M675 162Q632 70 556.0 27.5Q480 -15 391 -15Q292 -15 215.5 31.5Q139 78 95.5 160.0Q52 242 52 350Q52 436 79.5 505.0Q107 574 156.0 623.5Q205 673 269.5 699.0Q334 725 409 725Q477 725 541.0 704.0Q605 683 662 650V474H649L644 487Q604 588 539.0 636.0Q474 684 388 684Q281 684 222.5 612.5Q164 541 164 407Q164 302 199.0 220.5Q234 139 294.5 92.5Q355 46 433 46Q489 46 547.0 75.5Q605 105 647 179Z"
            transform="translate(23.50 19.50) scale(0.02 -0.02)"
          />
          <path
            d="M188 0H20V6L83 42Q95 49 99.5 55.5Q104 62 104 75V635Q104 649 99.5 655.0Q95 661 83 668L20 704V710H515L517 699L540 536L534 535L430 659Q422 669 416.0 672.0Q410 675 396 675H198V371H369Q383 371 389.0 375.5Q395 380 402 392L444 464H450V243H444L402 315Q395 327 389.0 331.5Q383 336 369 336H198V75Q198 62 202.5 55.5Q207 49 219 42L282 6V0Z"
            transform="translate(4.60 36.70) scale(0.02 -0.02)"
          />
          <path
            d="M678 257Q678 203 662.5 154.0Q647 105 612.0 67.0Q577 29 520.0 7.0Q463 -15 380 -15Q322 -15 271.0 -1.5Q220 12 181.5 44.5Q143 77 121.5 132.0Q100 187 100 270V635Q100 649 95.5 655.0Q91 661 79 668L16 704V710H295V704L232 668Q220 661 215.5 655.0Q211 649 211 635V257Q211 142 270.5 81.5Q330 21 432 21Q530 21 586.0 79.5Q642 138 642 262V635Q642 649 637.5 655.0Q633 661 621 668L558 704V710H762V704L699 668Q687 661 682.5 655.0Q678 649 678 635Z"
            transform="translate(21.76 36.70) scale(0.02 -0.02)"
          />
        </g>
      </svg>
    </Link>
  );
}
