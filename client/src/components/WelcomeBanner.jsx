import { ArrowRight, Sparkles, Recycle } from 'lucide-react';

const WelcomeBanner = () => {
  return (
    <section className="welcome-banner">
      <div className="banner-content">
        <div className="banner-label">
          <Sparkles size={15} />
          SMART RETURNS MANAGEMENT
        </div>

        <h1>
          Smarter Returns.
          <br />A Greener Tomorrow.
        </h1>

        <p>
          Manage your returns efficiently, delight your customers, and build a
          more sustainable business.
        </p>

        <button className="banner-button">
          Explore Dashboard
          <ArrowRight size={17} />
        </button>
      </div>

      <div className="banner-decoration">
        <div className="banner-circle">
          <Recycle size={90} />
        </div>
      </div>
    </section>
  );
};

export default WelcomeBanner;
