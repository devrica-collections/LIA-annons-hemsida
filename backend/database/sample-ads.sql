USE annons_plattform;
START TRANSACTION;

INSERT INTO users (auth0_id, name, email)
SELECT 'demo|sample-seller', 'Alex Demo', 'alex@example.test'
WHERE NOT EXISTS (
    SELECT 1 FROM users WHERE auth0_id = 'demo|sample-seller'
);

INSERT INTO ads (user_id, title, description, price, category, status)
SELECT seller.id, sample.title, sample.description, sample.price, sample.category, sample.status
FROM users AS seller
CROSS JOIN (
    SELECT 'Längdskidor 180 cm' AS title, 'Vallningsfria skidor med bindningar.' AS description,
           650.00 AS price, 'Skidåkning' AS category, 'aktiv' AS status
    UNION ALL
    SELECT 'Fotboll storlek 5', 'Lätt använd fotboll för utomhusspel.', 120.00, 'Fotboll', 'aktiv'
    UNION ALL
    SELECT 'Boxningshandskar 12 oz', 'Ett par handskar i gott skick.', 250.00, 'Kampsport', 'såld'
) AS sample
WHERE seller.auth0_id = 'demo|sample-seller'
  AND NOT EXISTS (
      SELECT 1 FROM ads WHERE user_id = seller.id AND title = sample.title
  );

COMMIT;

SELECT ads.id, ads.title, ads.price, ads.status
FROM ads
