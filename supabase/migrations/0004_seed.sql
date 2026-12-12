-- CHUTI WORLD – seed: ONLY the nine initial products. Stock starts at 0: set stock in /admin before taking orders.
-- Descriptions/specifications are intentionally empty: add real details in /admin (nothing is invented).

insert into public.categories (name, slug, sort_order) values ('Remote Control Toys', 'remote-control-toys', 1)
on conflict (slug) do nothing;

insert into public.products (slug, name, price, stock_quantity, category_id)
select v.slug, v.name, v.price, 0, (select id from public.categories where slug = 'remote-control-toys')
from (values
  ('rc-car-115-crawler',  'RC Car 1:15 Crawler',  499),
  ('rc-car-130-extended', 'RC Car 1:30 Extended', 399),
  ('rc-cars-130',         'RC Cars 1:30',         159),
  ('rc-cars-camera',      'RC Cars Camera',       799),
  ('rc-chopper',          'RC Chopper',           699),
  ('rc-drone',            'RC Drone',             249),
  ('rc-mustang',          'RC Mustang',           179),
  ('rc-polo-115',         'RC Polo 1:15',         419),
  ('rc-robots',           'RC Robots',             29)
) as v(slug, name, price)
on conflict (slug) do nothing;

-- Store settings. Shipping starts at 0 (no fee invented): set your real charges in /admin/settings.
insert into public.store_settings (key, value) values
  ('shipping_charge', '0'), ('free_shipping_threshold', 'null'), ('min_order_amount', '0'),
  ('cod_enabled', 'true'), ('delivery_areas', '[]'), ('estimated_delivery_text', 'null'),
  ('announcement', '"Welcome to CHUTI WORLD – Little Hand, Big Smile"'), ('testimonials', '[]'),
  ('policy_return-policy', '{"title":"Return Policy","body":""}'),
  ('policy_refund-policy', '{"title":"Refund Policy","body":""}'),
  ('policy_cancellation-policy', '{"title":"Cancellation Policy","body":""}'),
  ('policy_privacy-policy', '{"title":"Privacy Policy","body":""}'),
  ('policy_terms-and-conditions', '{"title":"Terms and Conditions","body":""}'),
  ('policy_shipping-and-delivery', '{"title":"Shipping and Delivery Policy","body":""}')
on conflict (key) do nothing;
