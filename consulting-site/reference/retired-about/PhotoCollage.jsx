const photos = [
  ['conversation', '/assets/v3/dhiraj-coaching.webp', 'Dhiraj talking with a young goalkeeper before a game in Frisco, Texas', 1440, 1080],
  ['strategy', '/assets/v3/dhiraj-strategy.webp', 'Dhiraj explaining a game to his young players in Frisco, Texas', 1024, 768],
  ['team', '/assets/collage/team-after-game.webp', 'Young football players in red shirts and their coaches after a game', 960, 720],
  ['families', '/assets/collage/families-after-game.webp', 'Young players, families and coach together after a game', 960, 720],
  ['evening', '/assets/collage/evening-session.webp', 'Young players gathered around their coach during an evening football session', 960, 720],
  ['training', '/assets/collage/training-session.webp', 'Children running together during a football training session', 960, 720],
];

export default function PhotoCollage() {
  return (
    <figure className="photo-collage" aria-label="Dhiraj coaching through LetsAimIt">
      <div className="collage-field" data-scroll-collage="">
        {photos.map(([name, src, alt, width, height]) => (
          <div className={`collage-photo collage-${name}`} key={name}>
            <img src={src} aria-describedby={name === 'conversation' ? 'coaching-conversation-caption' : name === 'strategy' ? 'coaching-strategy-caption' : undefined} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
          </div>
        ))}
      </div>
      <figcaption className="collage-captions"><span id="coaching-conversation-caption">Before the game</span>{' '}<span id="coaching-strategy-caption">Planning with the team</span></figcaption>
    </figure>
  );
}
