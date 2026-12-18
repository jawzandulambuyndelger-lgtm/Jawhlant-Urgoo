"use client";
import { Calculator, Check, Info } from "lucide-react";
import {
  calculatePrice,
  money,
  paymentOptions,
  type DownPayment,
} from "@/lib/project";
import { useRef, useState } from "react";
import { useContentMotion } from "@/lib/use-content-motion";
export default function PriceCalculator({
  area,
  onAreaChange,
}: {
  area: number;
  onAreaChange: (area: number) => void;
}) {
  const [percent, setPercent] = useState<DownPayment>(30);
  const resultPanel = useRef<HTMLDivElement>(null);
  useContentMotion(
    resultPanel,
    `${area}-${percent}`,
    ".total-price, dd, .result-subtitle",
  );
  const result = calculatePrice(area, percent);
  return (
    <section id="calculator" className="calculator-section section-pad">
      <div className="section-heading">
        <div>
          <span className="eyebrow">05 / ИРЭЭДҮЙДЭЭ ХӨРӨНГӨ ОРУУЛ</span>
          <h2>
            Төлөвлөсөн сонголт.
            <br />
            <em>Тодорхой тооцоо.</em>
          </h2>
        </div>
        <Calculator size={34} strokeWidth={1} />
      </div>
      <div className="calculator-layout">
        <div className="calculator-inputs">
          <div className="field-label" id="type-label">
            <span aria-hidden="true">01</span> <span>Байрны төрөл</span>
          </div>
          <div
            className="type-options"
            role="group"
            aria-labelledby="type-label"
          >
            {[
              [43.43, 2],
              [61.75, 3],
            ].map(([a, r]) => (
              <button
                key={a}
                className={area === a ? "active" : ""}
                aria-pressed={area === a}
                onClick={() => onAreaChange(a)}
              >
                <span>
                  {r} өрөө {area === a && <Check size={17} />}
                </span>
                <strong>
                  {a} <small>м²</small>
                </strong>
              </button>
            ))}
          </div>
          <label className="field-label" htmlFor="area-select">
            02 <span>Нийт талбай</span>
          </label>
          <select
            id="area-select"
            aria-label="Нийт талбай"
            value={area}
            onChange={(e) => onAreaChange(Number(e.target.value))}
          >
            <option value={43.43}>43.43 м² — 2 өрөө</option>
            <option value={61.75}>61.75 м² — 3 өрөө</option>
          </select>
          <div className="field-label">
            03 <span>Урьдчилгаа төлбөр</span>
          </div>
          <div
            className="payment-options"
            aria-label="Урьдчилгаа төлбөрийн хувь"
          >
            {paymentOptions.map((p) => (
              <button
                key={p}
                aria-pressed={percent === p}
                className={percent === p ? "active" : ""}
                onClick={() => setPercent(p)}
              >
                {p === 0 ? "Суурь" : `${p}%`}
              </button>
            ))}
          </div>
          <p className="calculator-note">
            <Info size={16} />
            {percent === 0
              ? "Суурь үнэ: 4,600,000 ₮ / м². Урьдчилгаа нөхцөл сонгож хөнгөлөлттэй үнийг харна уу."
              : `${percent}% урьдчилгаа төлөлтийн сурталчилгааны нөхцөл.`}
          </p>
        </div>
        <div className="price-result" aria-live="polite" ref={resultPanel}>
          <span className="eyebrow">ТАНЫ СОНГОСОН БАЙРНЫ УРЬДЧИЛСАН ҮНЭ</span>
          <div className="total-price" data-testid="total-price">
            {money(result.total)}
          </div>
          <span className="result-subtitle">
            {area} м² · {area === 43.43 ? 2 : 3} өрөө
          </span>
          <dl>
            <div>
              <dt>1 м²-ийн үнэ</dt>
              <dd data-testid="meter-price">{money(result.pricePerMeter)}</dd>
            </div>
            <div>
              <dt>
                Урьдчилгаа төлбөр <span>({percent}%)</span>
              </dt>
              <dd data-testid="down-payment">{money(result.down)}</dd>
            </div>
            <div>
              <dt>Үлдэгдэл төлбөр</dt>
              <dd data-testid="remaining">{money(result.remaining)}</dd>
            </div>
          </dl>
        </div>
      </div>
      <div className="payment-terms">
        {[
          "30% урьдчилгаа төлөөд үлдэгдлийг ашиглалтад орох хүртэл хуваан төлөх боломжтой.",
          "100% бэлэн төлөлтөд хөнгөлөлттэй нөхцөл.",
          "Toyota болон Япон автомашины бартер оролцуулах боломж.",
          "Худалдаа хөгжлийн банкны орон сууцны энгийн зээлд хамрагдах боломж.",
        ].map((text, i) => (
          <div key={text}>
            <span>0{i + 1}</span>
            <p>{text}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
