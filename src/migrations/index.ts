import * as migration_20251009_155501_initial from './20251009_155501_initial';
import * as migration_20260818_220352_catch_up_events_gallery_globalpages_contact from './20260818_220352_catch_up_events_gallery_globalpages_contact';
import * as migration_20260818_224653_payload_3_88_schema from './20260818_224653_payload_3_88_schema';
import * as migration_20260819_211700_events_agenda_entries from './20260819_211700_events_agenda_entries';
import * as migration_20260819_225908_posts_program_schedule from './20260819_225908_posts_program_schedule';
import * as migration_20260820_082249_search_schedule from './20260820_082249_search_schedule';
import * as migration_20260821_103725_nav_entries_from_pages from './20260821_103725_nav_entries_from_pages';
import * as migration_20260821_111814_icon_cards_block from './20260821_111814_icon_cards_block';
import * as migration_20260822_091833_media_links_block from './20260822_091833_media_links_block';
import * as migration_20260823_132746_membership_tiers_block from './20260823_132746_membership_tiers_block';
import * as migration_20260823_140300_membership_tier_enable_link from './20260823_140300_membership_tier_enable_link';
import * as migration_20260828_150007_program_registration_status from './20260828_150007_program_registration_status';
import * as migration_20260829_program_availability_and_audience from './20260829_program_availability_and_audience';
import * as migration_20260830_092729_event_start_location from './20260830_092729_event_start_location';
import * as migration_20260830_110506_outing_categories from './20260830_110506_outing_categories';
import * as migration_20260901_143542_outing_category_credential from './20260901_143542_outing_category_credential';
import * as migration_20260902_092053_drop_team_directory from './20260902_092053_drop_team_directory';
import * as migration_20260902_101108_adherents from './20260902_101108_adherents';
import * as migration_20260902_175758_drop_board_rank from './20260902_175758_drop_board_rank';
import * as migration_20260902_190828_profile_cards_block from './20260902_190828_profile_cards_block';
import * as migration_20260905_093601_hero_subtitle from './20260905_093601_hero_subtitle';
import * as migration_20260920_111116_home_hero_image from './20260920_111116_home_hero_image';
import * as migration_20260921_094500_header_nav_item_order from './20260921_094500_header_nav_item_order';
import * as migration_20261003_102651_trombinoscope_block from './20261003_102651_trombinoscope_block';
import * as migration_20261003_105129_payload_3_90_upgrade from './20261003_105129_payload_3_90_upgrade';
import * as migration_20261004_120000_normalise_adherent_phones from './20261004_120000_normalise_adherent_phones';
import * as migration_20261015_144900_contact_form_global from './20261015_144900_contact_form_global';
import * as migration_20261017_120405_remove_content_password from './20261017_120405_remove_content_password';
import * as migration_20261203_125541_link_to_media from './20261203_125541_link_to_media';
import * as migration_20261227_102938_home_page_texts from './20261227_102938_home_page_texts';
import * as migration_20261227_103112_event_distance_and_elevation from './20261227_103112_event_distance_and_elevation';
import * as migration_20261227_103402_event_members_only from './20261227_103402_event_members_only';
import * as migration_20261227_105721_payload_3_97_schema from './20261227_105721_payload_3_97_schema';
import * as migration_20261227_111555_event_page_content from './20261227_111555_event_page_content';
import * as migration_20261227_111833_event_animateurs from './20261227_111833_event_animateurs';
import * as migration_20261228_134830_member_space from './20261228_134830_member_space';

export const migrations = [
  {
    up: migration_20251009_155501_initial.up,
    down: migration_20251009_155501_initial.down,
    name: '20251009_155501_initial',
  },
  {
    up: migration_20260818_220352_catch_up_events_gallery_globalpages_contact.up,
    down: migration_20260818_220352_catch_up_events_gallery_globalpages_contact.down,
    name: '20260818_220352_catch_up_events_gallery_globalpages_contact',
  },
  {
    up: migration_20260818_224653_payload_3_88_schema.up,
    down: migration_20260818_224653_payload_3_88_schema.down,
    name: '20260818_224653_payload_3_88_schema',
  },
  {
    up: migration_20260819_211700_events_agenda_entries.up,
    down: migration_20260819_211700_events_agenda_entries.down,
    name: '20260819_211700_events_agenda_entries',
  },
  {
    up: migration_20260819_225908_posts_program_schedule.up,
    down: migration_20260819_225908_posts_program_schedule.down,
    name: '20260819_225908_posts_program_schedule',
  },
  {
    up: migration_20260820_082249_search_schedule.up,
    down: migration_20260820_082249_search_schedule.down,
    name: '20260820_082249_search_schedule',
  },
  {
    up: migration_20260821_103725_nav_entries_from_pages.up,
    down: migration_20260821_103725_nav_entries_from_pages.down,
    name: '20260821_103725_nav_entries_from_pages',
  },
  {
    up: migration_20260821_111814_icon_cards_block.up,
    down: migration_20260821_111814_icon_cards_block.down,
    name: '20260821_111814_icon_cards_block',
  },
  {
    up: migration_20260822_091833_media_links_block.up,
    down: migration_20260822_091833_media_links_block.down,
    name: '20260822_091833_media_links_block',
  },
  {
    up: migration_20260823_132746_membership_tiers_block.up,
    down: migration_20260823_132746_membership_tiers_block.down,
    name: '20260823_132746_membership_tiers_block',
  },
  {
    up: migration_20260823_140300_membership_tier_enable_link.up,
    down: migration_20260823_140300_membership_tier_enable_link.down,
    name: '20260823_140300_membership_tier_enable_link',
  },
  {
    up: migration_20260828_150007_program_registration_status.up,
    down: migration_20260828_150007_program_registration_status.down,
    name: '20260828_150007_program_registration_status',
  },
  {
    up: migration_20260829_program_availability_and_audience.up,
    down: migration_20260829_program_availability_and_audience.down,
    name: '20260829_program_availability_and_audience',
  },
  {
    up: migration_20260830_092729_event_start_location.up,
    down: migration_20260830_092729_event_start_location.down,
    name: '20260830_092729_event_start_location',
  },
  {
    up: migration_20260830_110506_outing_categories.up,
    down: migration_20260830_110506_outing_categories.down,
    name: '20260830_110506_outing_categories',
  },
  {
    up: migration_20260901_143542_outing_category_credential.up,
    down: migration_20260901_143542_outing_category_credential.down,
    name: '20260901_143542_outing_category_credential',
  },
  {
    up: migration_20260902_092053_drop_team_directory.up,
    down: migration_20260902_092053_drop_team_directory.down,
    name: '20260902_092053_drop_team_directory',
  },
  {
    up: migration_20260902_101108_adherents.up,
    down: migration_20260902_101108_adherents.down,
    name: '20260902_101108_adherents',
  },
  {
    up: migration_20260902_175758_drop_board_rank.up,
    down: migration_20260902_175758_drop_board_rank.down,
    name: '20260902_175758_drop_board_rank',
  },
  {
    up: migration_20260902_190828_profile_cards_block.up,
    down: migration_20260902_190828_profile_cards_block.down,
    name: '20260902_190828_profile_cards_block',
  },
  {
    up: migration_20260905_093601_hero_subtitle.up,
    down: migration_20260905_093601_hero_subtitle.down,
    name: '20260905_093601_hero_subtitle',
  },
  {
    up: migration_20260920_111116_home_hero_image.up,
    down: migration_20260920_111116_home_hero_image.down,
    name: '20260920_111116_home_hero_image',
  },
  {
    up: migration_20260921_094500_header_nav_item_order.up,
    down: migration_20260921_094500_header_nav_item_order.down,
    name: '20260921_094500_header_nav_item_order',
  },
  {
    up: migration_20261003_102651_trombinoscope_block.up,
    down: migration_20261003_102651_trombinoscope_block.down,
    name: '20261003_102651_trombinoscope_block',
  },
  {
    up: migration_20261003_105129_payload_3_90_upgrade.up,
    down: migration_20261003_105129_payload_3_90_upgrade.down,
    name: '20261003_105129_payload_3_90_upgrade',
  },
  {
    up: migration_20261004_120000_normalise_adherent_phones.up,
    down: migration_20261004_120000_normalise_adherent_phones.down,
    name: '20261004_120000_normalise_adherent_phones',
  },
  {
    up: migration_20261015_144900_contact_form_global.up,
    down: migration_20261015_144900_contact_form_global.down,
    name: '20261015_144900_contact_form_global',
  },
  {
    up: migration_20261017_120405_remove_content_password.up,
    down: migration_20261017_120405_remove_content_password.down,
    name: '20261017_120405_remove_content_password',
  },
  {
    up: migration_20261203_125541_link_to_media.up,
    down: migration_20261203_125541_link_to_media.down,
    name: '20261203_125541_link_to_media',
  },
  {
    up: migration_20261227_102938_home_page_texts.up,
    down: migration_20261227_102938_home_page_texts.down,
    name: '20261227_102938_home_page_texts',
  },
  {
    up: migration_20261227_103112_event_distance_and_elevation.up,
    down: migration_20261227_103112_event_distance_and_elevation.down,
    name: '20261227_103112_event_distance_and_elevation',
  },
  {
    up: migration_20261227_103402_event_members_only.up,
    down: migration_20261227_103402_event_members_only.down,
    name: '20261227_103402_event_members_only',
  },
  {
    up: migration_20261227_105721_payload_3_97_schema.up,
    down: migration_20261227_105721_payload_3_97_schema.down,
    name: '20261227_105721_payload_3_97_schema',
  },
  {
    up: migration_20261227_111555_event_page_content.up,
    down: migration_20261227_111555_event_page_content.down,
    name: '20261227_111555_event_page_content',
  },
  {
    up: migration_20261227_111833_event_animateurs.up,
    down: migration_20261227_111833_event_animateurs.down,
    name: '20261227_111833_event_animateurs',
  },
  {
    up: migration_20261228_134830_member_space.up,
    down: migration_20261228_134830_member_space.down,
    name: '20261228_134830_member_space',
  },
];
