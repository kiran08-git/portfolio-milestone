import logoImg from "../../assets/images/growfolio-logo.png";

export function BrandMark({ width = 36, height = 36 }) {
  return <img className="brand-mark" src={logoImg} alt="" width={width} height={height} />;
}
