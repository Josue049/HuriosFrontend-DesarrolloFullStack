import Footer from "../components/layout/Footer"
import Navbar from "../components/layout/Navbar"
import useReveal from "../hooks/useReveal"

const STORE_PHOTO = "/assets/imgs/banner3.jpg";

const ICONS = {
    target: "M12 21a9 9 0 119-9M12 17a5 5 0 115-5M12 12l7-7m0 0V2m0 3h3",
    star: "M12 3l2.7 5.8 6.3.8-4.6 4.4 1.2 6.2L12 17.100 6.400 20.200l1.200-6.200L3 9.600l6.300-.8L12 3z",
    shield: "M12 3l8 3v6c0 4.500-3.400 7.900-8 9-4.600-1.100-8-4.500-8-9V6l8-3zm-3.500 9l2.500 2.500 4.500-5",
    bolt: "M13 2L4 14h7v8l9-12h-7V2z",
    headset: "M4 15v-3a8 8 0 0116 0v3M4 13h3v6H5a1 1 0 01-1-1v-5zm16 0h-3v6h2a1 1 0 001-1v-5zm-2 6c0 1.500-2 2.500-5 2.500",
};

const COMMITMENTS = [
    { title: "Calidad Garantizada", icon: ICONS.shield, text: "Todos nuestros productos pasan rigurosos controles de calidad." },
    { title: "Entrega Rápida", icon: ICONS.bolt, text: "Envíos rápidos y seguros a todo el país." },
    { title: "Soporte Técnico", icon: ICONS.headset, text: "Asesoría especializada antes y después de la compra." },
];

function Icon({ path, className }: { path: string; className: string }) {
    return (
        <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
            <path d={path} />
        </svg>
    );
}

export function About() {
    // Inicializar observer para animaciones de scroll
    useReveal();

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar />

            <main className="flex-grow about">
                {/* Portada */}
                <header className="about-hero">
                    <div className="about-hero-art" aria-hidden />
                    <div className="relative z-10 max-w-5xl mx-auto px-5 pt-8 pb-6">
                        <p className="about-kicker">Sobre nosotros</p>
                        <h1 className="about-title">
                            <span className="about-title-small">Conoce a</span>
                            <span className="about-title-main">
                                Hurios <b>Rally</b>
                                <i className="checkers" aria-hidden />
                            </span>
                        </h1>
                        <p className="mt-3 max-w-xl text-base">
                            Tu tienda de confianza para repuestos y accesorios de motocicletas.
                        </p>
                    </div>
                </header>

                <div className="max-w-5xl mx-auto px-4 pb-6">
                    <div data-reveal className="neon-frame">
                        <img src={STORE_PHOTO} alt="Interior de la tienda Hurios Rally" className="w-full h-60 md:h-80 object-cover" />
                    </div>

                    {/* Introducción */}
                    <div data-reveal className="text-center max-w-3xl mx-auto mt-8 space-y-5 leading-relaxed">
                        <p>
                            En <strong className="text-[var(--accent-soft)] text-lg">Hurios Rally</strong> nos especializamos en
                            ofrecer repuestos y accesorios de alta calidad para motocicletas de todas las marcas. Con años de
                            experiencia en el sector, nos hemos consolidado como la tienda de confianza para motociclistas que
                            buscan calidad y garantía.
                        </p>
                        <p>
                            Nuestro compromiso es brindar productos originales y de primera calidad, acompañados de un servicio
                            al cliente excepcional que garantiza la satisfacción de nuestros usuarios.
                        </p>
                    </div>
                    <div className="glow-divider" aria-hidden />

                    {/* Misión */}
                    <section data-reveal className="story-card">
                        <img src={STORE_PHOTO} alt="Vitrinas de cascos y neumáticos" className="story-photo story-photo-left" />
                        <div className="story-text">
                            <h2>
                                <Icon path={ICONS.target} className="w-9 h-9 text-[var(--accent)] shrink-0" />
                                Nuestra Misión
                            </h2>
                            <p>
                                Proveer a los motociclistas repuestos y accesorios de la más alta calidad, garantizando
                                seguridad, rendimiento y durabilidad en cada uno de nuestros productos.
                            </p>
                        </div>
                    </section>

                    {/* Experiencia */}
                    <section data-reveal className="story-card story-card-reverse">
                        <img src={STORE_PHOTO} alt="Repuestos disponibles en la tienda" className="story-photo story-photo-right" />
                        <div className="story-text">
                            <h2>
                                <Icon path={ICONS.star} className="w-9 h-9 text-[var(--accent)] shrink-0" />
                                Nuestra Experiencia
                            </h2>
                            <p>
                                Con más de una década en el mercado de repuestos para motocicletas, hemos construido una sólida
                                reputación basada en la confianza, calidad y servicio excepcional.
                            </p>
                            <p>
                                Nuestro equipo de expertos conoce a fondo cada producto que ofrecemos, lo que nos permite
                                brindar asesoría especializada y garantizar que cada cliente obtenga el repuesto correcto para
                                su motocicleta.
                            </p>
                        </div>
                    </section>

                    {/* Compromiso */}
                    <section data-reveal className="mt-10">
                        <div className="lined-heading">
                            <h2 className="section-title">Nuestro Compromiso</h2>
                        </div>
                        <ul className="grid grid-cols-1 md:grid-cols-3 gap-5 mt-6">
                            {COMMITMENTS.map((item) => (
                                <li key={item.title} className="commit-card">
                                    <span className="commit-icon">
                                        <Icon path={item.icon} className="w-8 h-8" />
                                    </span>
                                    <h3 className="text-lg font-bold mt-3 mb-1">{item.title}</h3>
                                    <p className="text-sm">{item.text}</p>
                                </li>
                            ))}
                        </ul>
                    </section>
                </div>
            </main>

            <Footer />
        </div>
    )
}
