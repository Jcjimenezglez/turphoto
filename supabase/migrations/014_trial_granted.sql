-- Free trial flag: new users get 1 credit + trial_granted so /home stays
-- accessible after the free credit is spent (generate still requires credits > 0).
alter table users
  add column if not exists trial_granted boolean not null default false;
