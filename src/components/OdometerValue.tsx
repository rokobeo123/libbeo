const DIGITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

type Props = {
  formatted: string;
};

export function OdometerValue({ formatted }: Props) {
  return (
    <span className="odometer-value" aria-label={formatted}>
      {Array.from(formatted).map((ch, idx) => {
        if (ch >= '0' && ch <= '9') {
          return (
            <span className="digit-window" key={idx} aria-hidden="true">
              <span className="digit-strip" data-digit={ch}>
                {DIGITS.map((d) => (
                  <span className="digit-cell" key={d}>
                    {d}
                  </span>
                ))}
              </span>
            </span>
          );
        }
        return (
          <span className="digit-static" key={idx} aria-hidden="true">
            {ch}
          </span>
        );
      })}
    </span>
  );
}
