// Outils de mouvement partagés par toute la scène.

export const clamp = (x, min, max) => Math.min(max, Math.max(min, x));
export const clamp01 = (x) => clamp(x, 0, 1);
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp01(t)) ** 3;

// Rend la main au navigateur : à attendre entre deux morceaux d'un long calcul, pour ne pas figer la page.
export const pause = () => new Promise((resolve) => setTimeout(resolve, 0));

// Transition douce de 0 à 1 quand x passe de a à b.
export const smoothstep = (a, b, x) => {
  const t = clamp01((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

// Écrasement « dessin animé » après un choc : hauteur relative de l'objet, `since` secondes après l'impact.
export const squashAfter = (since) => (since < 0 ? 1 : 1 - 0.24 * Math.exp(-7 * since) * Math.cos(18 * since));

// Ressort amorti : `value` rejoint `target` avec de l'inertie.
export class Spring {
  constructor(value, { stiffness = 110, damping = 20 } = {}) {
    this.value = value;
    this.target = value;
    this.velocity = 0;
    this.stiffness = stiffness;
    this.damping = damping;
  }

  step(dt) {
    const force = (this.target - this.value) * this.stiffness - this.velocity * this.damping;
    this.velocity += force * dt;
    this.value += this.velocity * dt;
  }

  // Va directement à la cible (utilisé quand l'utilisateur réduit les animations).
  jump() {
    this.value = this.target;
    this.velocity = 0;
  }
}
