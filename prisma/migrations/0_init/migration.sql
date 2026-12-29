-- PostgreSQL schema converted from the MySQL dump (structure only)

CREATE EXTENSION IF NOT EXISTS citext;

-- Enum types
CREATE TYPE "albums_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "blocks_scope" AS ENUM ('full', 'message');
CREATE TYPE "circles_type" AS ENUM ('community', 'educational', 'business');
CREATE TYPE "circles_privacy" AS ENUM ('public', 'private', 'secret');
CREATE TYPE "circle_invites_status" AS ENUM ('pending', 'accepted', 'declined');
CREATE TYPE "circle_members_role" AS ENUM ('owner', 'admin', 'moderator', 'member');
CREATE TYPE "circle_members_status" AS ENUM ('active', 'pending', 'banned');
CREATE TYPE "conversations_type" AS ENUM ('direct', 'group');
CREATE TYPE "conversations_chat_theme_type" AS ENUM ('color', 'scenery', 'custom');
CREATE TYPE "conversation_participants_role" AS ENUM ('member', 'admin');
CREATE TYPE "conversation_participants_chat_theme_type" AS ENUM ('color', 'scenery', 'custom');
CREATE TYPE "events_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "event_responses_response" AS ENUM ('invited', 'going', 'interested', 'not_going');
CREATE TYPE "friend_lists_list_type" AS ENUM ('custom', 'close_friends', 'restricted');
CREATE TYPE "friend_requests_status" AS ENUM ('pending', 'accepted', 'declined', 'cancelled');
CREATE TYPE "memories_memory_type" AS ENUM ('on_this_day', 'friendship', 'recap', 'anniversary_video');
CREATE TYPE "messages_message_type" AS ENUM ('text', 'image', 'video', 'voice', 'gif', 'sticker', 'share', 'link', 'system');
CREATE TYPE "message_media_media_type" AS ENUM ('image', 'video');
CREATE TYPE "notifications_type" AS ENUM ('follow', 'reaction', 'comment', 'mention', 'friend_request', 'friend_accept', 'message_mention', 'story', 'share', 'reply', 'comment_reaction', 'circle_invite', 'circle_join_request', 'circle_request_approved', 'circle_post', 'circle_role_change', 'family_request', 'family_accept', 'tag', 'circle_mention', 'report_post_removed', 'report_action_taken', 'report_no_action', 'account_restricted', 'report_comment_removed', 'account_suspended', 'report_circle_removed');
CREATE TYPE "photo_tags_media_type" AS ENUM ('post', 'album_photo');
CREATE TYPE "photo_tags_status" AS ENUM ('pending', 'confirmed', 'removed');
CREATE TYPE "posts_post_type" AS ENUM ('text', 'photo', 'video', 'album', 'poll', 'gif', 'feeling_activity', 'checkin', 'background', 'share', 'link');
CREATE TYPE "posts_visibility" AS ENUM ('public', 'friends', 'only_me', 'specific', 'except');
CREATE TYPE "post_media_media_type" AS ENUM ('image', 'video');
CREATE TYPE "reactions_type" AS ENUM ('like', 'love', 'haha', 'wow', 'sad', 'angry', 'care');
CREATE TYPE "reports_target_type" AS ENUM ('post', 'comment', 'user', 'message', 'circle');
CREATE TYPE "reports_reason" AS ENUM ('spam', 'harassment', 'hate_speech', 'nudity', 'violence', 'misinformation', 'impersonation', 'self_harm', 'other');
CREATE TYPE "reports_status" AS ENUM ('pending', 'reviewed', 'resolved', 'dismissed');
CREATE TYPE "saved_items_item_type" AS ENUM ('post', 'album', 'video', 'reel', 'story');
CREATE TYPE "stories_visibility" AS ENUM ('public', 'friends', 'only_me', 'specific', 'except');
CREATE TYPE "users_role" AS ENUM ('user', 'moderator', 'admin');
CREATE TYPE "users_status" AS ENUM ('active', 'suspended', 'deleted');
CREATE TYPE "users_friend_request_privacy" AS ENUM ('everyone', 'friends_of_friends', 'no_one');
CREATE TYPE "users_avatar_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "users_cover_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "users_bio_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "users_friends_list_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "users_message_privacy" AS ENUM ('everyone', 'friends_of_friends', 'no_one');
CREATE TYPE "users_active_status_privacy" AS ENUM ('off', 'friends', 'some_friends', 'except_friends');
CREATE TYPE "users_default_story_privacy" AS ENUM ('public', 'friends', 'only_me', 'specific', 'except');
CREATE TYPE "user_family_members_status" AS ENUM ('pending', 'confirmed');
CREATE TYPE "user_profile_details_relationship_status" AS ENUM ('single', 'in_relationship', 'engaged', 'married', 'complicated', 'separated', 'divorced', 'widowed', 'prefer_not_to_say');
CREATE TYPE "user_profile_details_gender" AS ENUM ('female', 'male', 'custom', 'prefer_not_to_say');
CREATE TYPE "user_profile_details_work_education_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "user_profile_details_places_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "user_profile_details_relationship_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "user_profile_details_basic_info_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "user_profile_details_contact_info_privacy" AS ENUM ('public', 'friends', 'only_me');
CREATE TYPE "user_social_links_platform" AS ENUM ('instagram', 'x_twitter', 'youtube', 'linkedin', 'tiktok', 'github', 'facebook', 'website', 'other');
CREATE TYPE "verification_requests_document_type" AS ENUM ('nid', 'birth_certificate', 'driving_license');
CREATE TYPE "verification_requests_status" AS ENUM ('pending', 'approved', 'rejected', 'revoked');
CREATE TYPE "verification_requests_payment_status" AS ENUM ('unpaid', 'paid');
CREATE TYPE "videos_video_type" AS ENUM ('upload', 'live', 'reel');
CREATE TYPE "videos_privacy" AS ENUM ('public', 'friends', 'only_me');

-- Tables
CREATE TABLE "active_status_exceptions" (
  "user_id" BIGINT NOT NULL,
  "target_id" BIGINT NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "active_status_exceptions_pkey" PRIMARY KEY ("user_id", "target_id")
);

CREATE TABLE "albums" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "title" VARCHAR(120) NOT NULL,
  "description" VARCHAR(500),
  "cover_media_url" VARCHAR(255),
  "privacy" "albums_privacy" NOT NULL DEFAULT 'public',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "albums_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "album_photos" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "album_id" BIGINT NOT NULL,
  "media_url" VARCHAR(255) NOT NULL,
  "caption" VARCHAR(300),
  "position" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "album_photos_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "blocks" (
  "blocker_id" BIGINT NOT NULL,
  "blocked_id" BIGINT NOT NULL,
  "scope" "blocks_scope" NOT NULL DEFAULT 'full',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "blocks_pkey" PRIMARY KEY ("blocker_id", "blocked_id")
);

CREATE TABLE "circles" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "name" VARCHAR(100) NOT NULL,
  "slug" CITEXT NOT NULL,
  "type" "circles_type" NOT NULL DEFAULT 'community',
  "description" TEXT,
  "rules_text" TEXT,
  "cover_image_url" VARCHAR(255),
  "privacy" "circles_privacy" NOT NULL DEFAULT 'public',
  "owner_id" BIGINT NOT NULL,
  "member_count" INTEGER NOT NULL DEFAULT 0,
  "is_deleted" SMALLINT NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "circles_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_activity" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "circle_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "activity_type" VARCHAR(40) NOT NULL,
  "ref_type" VARCHAR(30),
  "ref_id" BIGINT,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "circle_activity_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_badges" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "circle_id" BIGINT NOT NULL,
  "name" VARCHAR(60) NOT NULL,
  "icon_url" VARCHAR(255),
  "description" VARCHAR(255),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "circle_badges_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_invites" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "circle_id" BIGINT NOT NULL,
  "inviter_id" BIGINT NOT NULL,
  "invitee_id" BIGINT NOT NULL,
  "status" "circle_invites_status" NOT NULL DEFAULT 'pending',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "responded_at" TIMESTAMP(0),
  CONSTRAINT "circle_invites_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_members" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "circle_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "role" "circle_members_role" NOT NULL DEFAULT 'member',
  "status" "circle_members_status" NOT NULL DEFAULT 'active',
  "joined_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "circle_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "circle_rules" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "circle_id" BIGINT NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  "title" VARCHAR(120) NOT NULL,
  "description" VARCHAR(500),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "circle_rules_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "comments" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "post_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "parent_id" BIGINT,
  "body" VARCHAR(1000) NOT NULL,
  "is_deleted" SMALLINT NOT NULL DEFAULT 0,
  "is_edited" SMALLINT NOT NULL DEFAULT 0,
  "edited_at" TIMESTAMP(0),
  "reply_count" INTEGER NOT NULL DEFAULT 0,
  "reaction_count" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "comments_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "conversations" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "uuid" VARCHAR(19),
  "public_id" CHAR(16) NOT NULL,
  "type" "conversations_type" NOT NULL DEFAULT 'direct',
  "title" VARCHAR(100),
  "avatar_url" VARCHAR(255),
  "chat_theme" VARCHAR(20),
  "chat_theme_type" "conversations_chat_theme_type" NOT NULL DEFAULT 'color',
  "chat_background_url" VARCHAR(500),
  "theme_updated_by" BIGINT,
  "theme_updated_at" TIMESTAMP(0),
  "direct_key" VARCHAR(40),
  "created_by" BIGINT NOT NULL,
  "last_message_at" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "conversations_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "conversation_participants" (
  "conversation_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "role" "conversation_participants_role" NOT NULL DEFAULT 'member',
  "nickname" VARCHAR(50),
  "nickname_updated_by" BIGINT,
  "nickname_updated_at" TIMESTAMP(0),
  "chat_theme" VARCHAR(20),
  "chat_theme_type" "conversation_participants_chat_theme_type" NOT NULL DEFAULT 'color',
  "chat_background_url" VARCHAR(500),
  "last_read_message_id" BIGINT,
  "last_read_at" TIMESTAMP(0),
  "is_muted" SMALLINT NOT NULL DEFAULT 0,
  "muted_until" TIMESTAMP(0),
  "is_archived" SMALLINT NOT NULL DEFAULT 0,
  "is_pinned" SMALLINT NOT NULL DEFAULT 0,
  "manually_unread" SMALLINT NOT NULL DEFAULT 0,
  "is_request" SMALLINT NOT NULL DEFAULT 0,
  "cleared_at" TIMESTAMP(0),
  "joined_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "left_at" TIMESTAMP(0),
  CONSTRAINT "conversation_participants_pkey" PRIMARY KEY ("conversation_id", "user_id")
);

CREATE TABLE "email_verifications" (
  "id" CHAR(32) NOT NULL,
  "user_id" BIGINT NOT NULL,
  "code_hash" VARCHAR(255) NOT NULL,
  "link_token_hash" VARCHAR(255) NOT NULL,
  "failed_attempts" SMALLINT NOT NULL DEFAULT 0,
  "locked_until" TIMESTAMP(0),
  "used_at" TIMESTAMP(0),
  "expires_at" TIMESTAMP(0) NOT NULL,
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "email_verifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "events" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "host_user_id" BIGINT NOT NULL,
  "title" VARCHAR(150) NOT NULL,
  "description" TEXT,
  "cover_image_url" VARCHAR(255),
  "location" VARCHAR(200),
  "is_online" SMALLINT NOT NULL DEFAULT 0,
  "online_link" VARCHAR(255),
  "start_time" TIMESTAMP(0) NOT NULL,
  "end_time" TIMESTAMP(0),
  "privacy" "events_privacy" NOT NULL DEFAULT 'friends',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "event_responses" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "event_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "response" "event_responses_response" NOT NULL DEFAULT 'invited',
  "responded_at" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "event_responses_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "follows" (
  "follower_id" BIGINT NOT NULL,
  "followee_id" BIGINT NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "follows_pkey" PRIMARY KEY ("follower_id", "followee_id")
);

CREATE TABLE "friend_lists" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "name" VARCHAR(60) NOT NULL,
  "list_type" "friend_lists_list_type" NOT NULL DEFAULT 'custom',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "friend_lists_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "friend_list_members" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "list_id" BIGINT NOT NULL,
  "member_user_id" BIGINT NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "friend_list_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "friend_requests" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "sender_id" BIGINT NOT NULL,
  "recipient_id" BIGINT NOT NULL,
  "status" "friend_requests_status" NOT NULL DEFAULT 'pending',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "friend_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "login_attempts" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "identifier" CITEXT NOT NULL,
  "ip_address" VARCHAR(45) NOT NULL,
  "success" SMALLINT NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "login_attempts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "memories" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "memory_type" "memories_memory_type" NOT NULL,
  "ref_type" VARCHAR(30),
  "ref_id" BIGINT,
  "media_url" VARCHAR(255),
  "occasion_date" DATE,
  "is_hidden" SMALLINT NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "memories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "messages" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "conversation_id" BIGINT NOT NULL,
  "sender_id" BIGINT NOT NULL,
  "message_type" "messages_message_type" NOT NULL DEFAULT 'text',
  "reply_to_id" BIGINT,
  "body" VARCHAR(2000),
  "image_url" VARCHAR(255),
  "media_url" VARCHAR(500),
  "is_forwarded" SMALLINT NOT NULL DEFAULT 0,
  "is_deleted" SMALLINT NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "edited_at" TIMESTAMP(0),
  "pinned_at" TIMESTAMP(0),
  "pinned_by" BIGINT,
  "media_duration_seconds" INTEGER,
  "is_view_once" SMALLINT NOT NULL DEFAULT 0,
  "allow_replay" SMALLINT NOT NULL DEFAULT 0,
  "view_once_opened_at" TIMESTAMP(0),
  "share_type" VARCHAR(20),
  "share_ref_id" BIGINT,
  "share_meta" TEXT,
  "forwarded_from_message_id" BIGINT,
  "visible_to_user_id" BIGINT,
  CONSTRAINT "messages_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "message_deletes" (
  "message_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "deleted_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "message_deletes_pkey" PRIMARY KEY ("message_id", "user_id")
);

CREATE TABLE "message_deliveries" (
  "message_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "delivered_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "message_deliveries_pkey" PRIMARY KEY ("message_id", "user_id")
);

CREATE TABLE "message_media" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "message_id" BIGINT NOT NULL,
  "media_url" VARCHAR(500) NOT NULL,
  "media_type" "message_media_media_type" NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "message_media_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "message_reactions" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "message_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "emoji" VARCHAR(16) NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "message_reactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notes" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "text" VARCHAR(60) NOT NULL,
  "emoji" VARCHAR(8),
  "expires_at" TIMESTAMP(0) NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "notes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "notifications" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "recipient_id" BIGINT NOT NULL,
  "actor_id" BIGINT NOT NULL,
  "type" "notifications_type" NOT NULL,
  "post_id" BIGINT,
  "comment_id" BIGINT,
  "message_id" BIGINT,
  "story_id" BIGINT,
  "circle_id" BIGINT,
  "is_read" SMALLINT NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "notifications_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "password_resets" (
  "id" CHAR(32) NOT NULL,
  "user_id" BIGINT NOT NULL,
  "code_hash" VARCHAR(255) NOT NULL,
  "link_token_hash" VARCHAR(255) NOT NULL,
  "failed_attempts" SMALLINT NOT NULL DEFAULT 0,
  "locked_until" TIMESTAMP(0),
  "verified_at" TIMESTAMP(0),
  "used_at" TIMESTAMP(0),
  "expires_at" TIMESTAMP(0) NOT NULL,
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "password_resets_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "photo_tags" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "media_type" "photo_tags_media_type" NOT NULL,
  "media_id" BIGINT NOT NULL,
  "tagged_user_id" BIGINT NOT NULL,
  "pos_x" DECIMAL(5,2),
  "pos_y" DECIMAL(5,2),
  "status" "photo_tags_status" NOT NULL DEFAULT 'pending',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "photo_tags_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "posts" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "uuid" VARCHAR(19),
  "public_id" CHAR(20),
  "user_id" BIGINT NOT NULL,
  "circle_id" BIGINT,
  "body" TEXT,
  "image_url" VARCHAR(255),
  "post_type" "posts_post_type" NOT NULL DEFAULT 'text',
  "feeling_activity" VARCHAR(120),
  "checkin_location" VARCHAR(150),
  "background_style" VARCHAR(60),
  "gif_url" VARCHAR(255),
  "link_url" VARCHAR(500),
  "link_title" VARCHAR(255),
  "link_description" TEXT,
  "link_image" VARCHAR(500),
  "link_site_name" VARCHAR(150),
  "shared_post_id" BIGINT,
  "visibility" "posts_visibility" NOT NULL DEFAULT 'public',
  "is_pinned" SMALLINT NOT NULL DEFAULT 0,
  "is_archived" SMALLINT NOT NULL DEFAULT 0,
  "reaction_count" INTEGER NOT NULL DEFAULT 0,
  "comment_count" INTEGER NOT NULL DEFAULT 0,
  "share_count" INTEGER NOT NULL DEFAULT 0,
  "is_deleted" SMALLINT NOT NULL DEFAULT 0,
  "is_edited" SMALLINT NOT NULL DEFAULT 0,
  "edited_at" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "posts_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_audience_lists" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "post_id" BIGINT NOT NULL,
  "list_id" BIGINT NOT NULL,
  CONSTRAINT "post_audience_lists_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_audience_users" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "post_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  CONSTRAINT "post_audience_users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_media" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "post_id" BIGINT NOT NULL,
  "media_url" VARCHAR(255) NOT NULL,
  "media_type" "post_media_media_type" NOT NULL DEFAULT 'image',
  "width" INTEGER,
  "height" INTEGER,
  "duration_seconds" INTEGER,
  "position" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "post_media_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_polls" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "post_id" BIGINT NOT NULL,
  "question" VARCHAR(255) NOT NULL,
  "allow_multiple" SMALLINT NOT NULL DEFAULT 0,
  "expires_at" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "post_polls_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_poll_options" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "poll_id" BIGINT NOT NULL,
  "option_text" VARCHAR(120) NOT NULL,
  "vote_count" INTEGER NOT NULL DEFAULT 0,
  "position" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "post_poll_options_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_poll_votes" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "poll_id" BIGINT NOT NULL,
  "option_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "post_poll_votes_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "post_shares" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "original_post_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "share_post_id" BIGINT,
  "caption" TEXT,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "post_shares_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "rate_limits" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "action" VARCHAR(50) NOT NULL,
  "identifier" VARCHAR(120) NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "rate_limits_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "reactions" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "post_id" BIGINT,
  "comment_id" BIGINT,
  "story_id" BIGINT,
  "type" "reactions_type" NOT NULL DEFAULT 'like',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "reactions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "reports" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "reporter_id" BIGINT NOT NULL,
  "target_type" "reports_target_type" NOT NULL,
  "target_id" BIGINT NOT NULL,
  "reason" "reports_reason" NOT NULL,
  "details" VARCHAR(500),
  "status" "reports_status" NOT NULL DEFAULT 'pending',
  "admin_note" VARCHAR(500),
  "action_taken" VARCHAR(30),
  "reviewed_by" BIGINT,
  "reviewed_at" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "reports_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "saved_items" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "item_type" "saved_items_item_type" NOT NULL,
  "item_id" BIGINT NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "saved_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "stickers" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "pack_name" VARCHAR(60) NOT NULL DEFAULT 'Classic',
  "emoji" VARCHAR(16) NOT NULL,
  "label" VARCHAR(60) NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  CONSTRAINT "stickers_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "stories" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "public_id" CHAR(20),
  "user_id" BIGINT NOT NULL,
  "media_url" VARCHAR(255) NOT NULL,
  "caption" VARCHAR(200),
  "visibility" "stories_visibility" NOT NULL DEFAULT 'friends',
  "view_count" INTEGER NOT NULL DEFAULT 0,
  "expires_at" TIMESTAMP(0) NOT NULL,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "stories_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "story_audience_lists" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "story_id" BIGINT NOT NULL,
  "list_id" BIGINT NOT NULL,
  CONSTRAINT "story_audience_lists_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "story_audience_users" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "story_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  CONSTRAINT "story_audience_users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "story_highlights" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "title" VARCHAR(60) NOT NULL,
  "cover_image_url" VARCHAR(255),
  "position" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "story_highlights_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "story_highlight_items" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "highlight_id" BIGINT NOT NULL,
  "story_id" BIGINT,
  "media_url" VARCHAR(255) NOT NULL,
  "caption" VARCHAR(200),
  "position" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "story_highlight_items_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "story_views" (
  "story_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "viewed_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "story_views_pkey" PRIMARY KEY ("story_id", "user_id")
);

CREATE TABLE "trusted_chat_devices" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "device_id" VARCHAR(64) NOT NULL,
  "ip_address" VARCHAR(45) NOT NULL,
  "user_agent" VARCHAR(255),
  "label" VARCHAR(120),
  "trusted_until" TIMESTAMP(0) NOT NULL,
  "last_verified_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "trusted_chat_devices_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "typing_status" (
  "conversation_id" BIGINT NOT NULL,
  "user_id" BIGINT NOT NULL,
  "updated_at" TIMESTAMP(0) NOT NULL,
  CONSTRAINT "typing_status_pkey" PRIMARY KEY ("conversation_id", "user_id")
);

CREATE TABLE "users" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "username" CITEXT NOT NULL,
  "email" CITEXT NOT NULL,
  "password_hash" VARCHAR(255) NOT NULL,
  "two_factor_secret" VARCHAR(64),
  "two_factor_enabled" SMALLINT NOT NULL DEFAULT 0,
  "two_factor_enabled_at" TIMESTAMP(0),
  "two_factor_backup_codes" TEXT,
  "display_name" VARCHAR(60) NOT NULL,
  "display_name_changed_at" TIMESTAMP(0),
  "bio" VARCHAR(280),
  "avatar_url" VARCHAR(255),
  "avatar_position_x" DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  "avatar_position_y" DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  "cover_url" VARCHAR(255),
  "cover_position_x" DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  "cover_position_y" DECIMAL(5,2) NOT NULL DEFAULT 50.00,
  "pinned_post_id" BIGINT,
  "role" "users_role" NOT NULL DEFAULT 'user',
  "status" "users_status" NOT NULL DEFAULT 'active',
  "is_private" SMALLINT NOT NULL DEFAULT 0,
  "friend_request_privacy" "users_friend_request_privacy" NOT NULL DEFAULT 'everyone',
  "avatar_privacy" "users_avatar_privacy" NOT NULL DEFAULT 'public',
  "cover_privacy" "users_cover_privacy" NOT NULL DEFAULT 'public',
  "bio_privacy" "users_bio_privacy" NOT NULL DEFAULT 'public',
  "friends_list_privacy" "users_friends_list_privacy" NOT NULL DEFAULT 'public',
  "accept_follow_requests" SMALLINT NOT NULL DEFAULT 0,
  "is_verified" SMALLINT NOT NULL DEFAULT 0,
  "verified_at" TIMESTAMP(0),
  "message_privacy" "users_message_privacy" NOT NULL DEFAULT 'everyone',
  "messaging_restricted_until" TIMESTAMP(0),
  "messaging_warned_at" TIMESTAMP(0),
  "email_verified_at" TIMESTAMP(0),
  "last_login_at" TIMESTAMP(0),
  "last_active_at" TIMESTAMP(0),
  "active_status_privacy" "users_active_status_privacy" NOT NULL DEFAULT 'friends',
  "default_story_privacy" "users_default_story_privacy" NOT NULL DEFAULT 'friends',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_chat_pins" (
  "user_id" BIGINT NOT NULL,
  "pin_hash" VARCHAR(255) NOT NULL,
  "failed_attempts" SMALLINT NOT NULL DEFAULT 0,
  "locked_until" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_chat_pins_pkey" PRIMARY KEY ("user_id")
);

CREATE TABLE "user_circle_badges" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "circle_id" BIGINT NOT NULL,
  "badge_id" BIGINT NOT NULL,
  "awarded_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_circle_badges_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_family_members" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "related_user_id" BIGINT,
  "relationship_type" VARCHAR(40) NOT NULL,
  "display_name" VARCHAR(100),
  "status" "user_family_members_status" NOT NULL DEFAULT 'pending',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_family_members_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_profile_details" (
  "user_id" BIGINT NOT NULL,
  "workplace" VARCHAR(100),
  "job_title" VARCHAR(100),
  "workplace_start_month" SMALLINT,
  "workplace_start_year" INTEGER,
  "workplace_end_month" SMALLINT,
  "workplace_end_year" INTEGER,
  "workplace_current" SMALLINT NOT NULL DEFAULT 0,
  "college" VARCHAR(100),
  "college_start_month" SMALLINT,
  "college_start_year" INTEGER,
  "college_end_month" SMALLINT,
  "college_end_year" INTEGER,
  "college_current" SMALLINT NOT NULL DEFAULT 0,
  "university" VARCHAR(100),
  "university_start_month" SMALLINT,
  "university_start_year" INTEGER,
  "university_end_month" SMALLINT,
  "university_end_year" INTEGER,
  "university_current" SMALLINT NOT NULL DEFAULT 0,
  "high_school" VARCHAR(100),
  "high_school_start_month" SMALLINT,
  "high_school_start_year" INTEGER,
  "high_school_end_month" SMALLINT,
  "high_school_end_year" INTEGER,
  "high_school_current" SMALLINT NOT NULL DEFAULT 0,
  "current_city" VARCHAR(100),
  "hometown" VARCHAR(100),
  "relationship_status" "user_profile_details_relationship_status",
  "relationship_since_month" SMALLINT,
  "relationship_since_year" INTEGER,
  "relationship_partner_id" BIGINT,
  "website" VARCHAR(255),
  "nickname" VARCHAR(60),
  "birthday" DATE,
  "birth_year_visible" SMALLINT NOT NULL DEFAULT 1,
  "gender" "user_profile_details_gender",
  "custom_gender" VARCHAR(60),
  "pronouns" VARCHAR(30),
  "languages" VARCHAR(255),
  "religious_views" VARCHAR(100),
  "political_views" VARCHAR(100),
  "contact_email" VARCHAR(190),
  "mobile_phone" VARCHAR(30),
  "work_education_privacy" "user_profile_details_work_education_privacy" NOT NULL DEFAULT 'public',
  "places_privacy" "user_profile_details_places_privacy" NOT NULL DEFAULT 'public',
  "relationship_privacy" "user_profile_details_relationship_privacy" NOT NULL DEFAULT 'public',
  "basic_info_privacy" "user_profile_details_basic_info_privacy" NOT NULL DEFAULT 'public',
  "contact_info_privacy" "user_profile_details_contact_info_privacy" NOT NULL DEFAULT 'friends',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_profile_details_pkey" PRIMARY KEY ("user_id")
);

CREATE TABLE "user_sessions" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "device_secret_hash" VARCHAR(64) NOT NULL,
  "user_agent" VARCHAR(255),
  "ip_address" VARCHAR(64),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "last_seen_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "revoked_at" TIMESTAMP(0),
  CONSTRAINT "user_sessions_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "user_social_links" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "platform" "user_social_links_platform" NOT NULL DEFAULT 'other',
  "url" VARCHAR(255) NOT NULL,
  "position" INTEGER NOT NULL DEFAULT 0,
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "user_social_links_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "verification_requests" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "document_type" "verification_requests_document_type" NOT NULL,
  "document_front_url" VARCHAR(255) NOT NULL,
  "document_back_url" VARCHAR(255) NOT NULL,
  "full_name_on_document" VARCHAR(100) NOT NULL,
  "status" "verification_requests_status" NOT NULL DEFAULT 'pending',
  "payment_status" "verification_requests_payment_status" NOT NULL DEFAULT 'unpaid',
  "admin_note" VARCHAR(500),
  "reviewed_by" BIGINT,
  "reviewed_at" TIMESTAMP(0),
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "verification_requests_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "videos" (
  "id" BIGINT GENERATED BY DEFAULT AS IDENTITY NOT NULL,
  "user_id" BIGINT NOT NULL,
  "video_url" VARCHAR(255) NOT NULL,
  "thumbnail_url" VARCHAR(255),
  "caption" VARCHAR(500),
  "video_type" "videos_video_type" NOT NULL DEFAULT 'upload',
  "duration_seconds" INTEGER,
  "view_count" INTEGER NOT NULL DEFAULT 0,
  "is_live" SMALLINT NOT NULL DEFAULT 0,
  "live_started_at" TIMESTAMP(0),
  "live_ended_at" TIMESTAMP(0),
  "privacy" "videos_privacy" NOT NULL DEFAULT 'public',
  "created_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(0) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT "videos_pkey" PRIMARY KEY ("id")
);

-- Indexes
CREATE INDEX "idx_ase_target" ON "active_status_exceptions" ("target_id");
CREATE INDEX "idx_albums_user" ON "albums" ("user_id", "created_at");
CREATE INDEX "idx_album_photos_album" ON "album_photos" ("album_id", "position");
CREATE INDEX "idx_blocks_blocked" ON "blocks" ("blocked_id");
CREATE UNIQUE INDEX "uniq_circle_slug" ON "circles" ("slug");
CREATE INDEX "idx_circles_owner" ON "circles" ("owner_id");
CREATE INDEX "idx_circle_activity_circle" ON "circle_activity" ("circle_id", "created_at");
CREATE INDEX "idx_circle_badges_circle" ON "circle_badges" ("circle_id");
CREATE UNIQUE INDEX "uniq_circle_invite" ON "circle_invites" ("circle_id", "invitee_id");
CREATE INDEX "idx_circle_invites_invitee" ON "circle_invites" ("invitee_id", "status");
CREATE UNIQUE INDEX "uniq_circle_member" ON "circle_members" ("circle_id", "user_id");
CREATE INDEX "idx_circle_members_user" ON "circle_members" ("user_id");
CREATE INDEX "idx_circle_members_user_status" ON "circle_members" ("user_id", "status");
CREATE INDEX "idx_circle_rules_circle" ON "circle_rules" ("circle_id", "position");
CREATE INDEX "fk_comments_user_idx" ON "comments" ("user_id");
CREATE INDEX "fk_comments_parent_idx" ON "comments" ("parent_id");
CREATE INDEX "idx_comments_post" ON "comments" ("post_id", "created_at");
CREATE INDEX "idx_comments_post_keyset" ON "comments" ("post_id", "created_at", "id");
CREATE UNIQUE INDEX "conversations_unique_public_id" ON "conversations" ("public_id");
CREATE UNIQUE INDEX "uq_conversations_direct_key" ON "conversations" ("direct_key");
CREATE UNIQUE INDEX "conversations_uuid" ON "conversations" ("uuid");
CREATE INDEX "idx_conversations_created_by" ON "conversations" ("created_by");
CREATE INDEX "idx_participants_user" ON "conversation_participants" ("user_id", "left_at");
CREATE INDEX "idx_conv_participants_user" ON "conversation_participants" ("user_id", "conversation_id");
CREATE INDEX "idx_email_verifications_user" ON "email_verifications" ("user_id");
CREATE INDEX "idx_email_verifications_created" ON "email_verifications" ("user_id", "created_at");
CREATE INDEX "idx_events_host" ON "events" ("host_user_id", "start_time");
CREATE INDEX "idx_events_upcoming" ON "events" ("start_time");
CREATE UNIQUE INDEX "uniq_event_response" ON "event_responses" ("event_id", "user_id");
CREATE INDEX "idx_event_responses_user" ON "event_responses" ("user_id", "response");
CREATE INDEX "idx_follows_followee" ON "follows" ("followee_id");
CREATE INDEX "idx_friend_lists_user" ON "friend_lists" ("user_id", "list_type");
CREATE UNIQUE INDEX "uniq_list_member" ON "friend_list_members" ("list_id", "member_user_id");
CREATE UNIQUE INDEX "uq_friend_requests_pair" ON "friend_requests" ("sender_id", "recipient_id");
CREATE INDEX "idx_friend_requests_recipient" ON "friend_requests" ("recipient_id", "status");
CREATE INDEX "idx_friend_requests_sender" ON "friend_requests" ("sender_id", "status");
CREATE INDEX "idx_login_attempts_identifier" ON "login_attempts" ("identifier", "created_at");
CREATE INDEX "idx_memories_user" ON "memories" ("user_id", "memory_type", "occasion_date");
CREATE INDEX "idx_messages_conversation" ON "messages" ("conversation_id", "created_at");
CREATE INDEX "idx_messages_sender" ON "messages" ("sender_id");
CREATE INDEX "idx_messages_reply_to" ON "messages" ("reply_to_id");
CREATE INDEX "idx_messages_pinned" ON "messages" ("conversation_id", "pinned_at");
CREATE INDEX "fk_messages_pinned_by_idx" ON "messages" ("pinned_by");
CREATE INDEX "messages_idx_message_type" ON "messages" ("message_type");
CREATE INDEX "messages_idx_pinned_at" ON "messages" ("pinned_at");
CREATE INDEX "messages_idx_visible_to_user_id" ON "messages" ("visible_to_user_id");
CREATE INDEX "fk_msgdel_user_idx" ON "message_deletes" ("user_id");
CREATE INDEX "fk_msgdeliv_user_idx" ON "message_deliveries" ("user_id");
CREATE INDEX "message_media_idx_message_id" ON "message_media" ("message_id");
CREATE UNIQUE INDEX "uniq_message_user" ON "message_reactions" ("message_id", "user_id");
CREATE INDEX "idx_message_reactions_message" ON "message_reactions" ("message_id");
CREATE INDEX "fk_msgreact_user_idx" ON "message_reactions" ("user_id");
CREATE UNIQUE INDEX "uniq_notes_user" ON "notes" ("user_id");
CREATE INDEX "idx_notes_expires" ON "notes" ("expires_at");
CREATE INDEX "fk_notif_actor_idx" ON "notifications" ("actor_id");
CREATE INDEX "fk_notif_post_idx" ON "notifications" ("post_id");
CREATE INDEX "fk_notif_comment_idx" ON "notifications" ("comment_id");
CREATE INDEX "idx_notif_recipient" ON "notifications" ("recipient_id", "is_read", "created_at");
CREATE INDEX "fk_notif_message_idx" ON "notifications" ("message_id");
CREATE INDEX "fk_notif_story_idx" ON "notifications" ("story_id");
CREATE INDEX "idx_password_resets_user_id" ON "password_resets" ("user_id");
CREATE INDEX "idx_phototags_media" ON "photo_tags" ("media_type", "media_id");
CREATE INDEX "idx_phototags_user" ON "photo_tags" ("tagged_user_id", "status");
CREATE UNIQUE INDEX "posts_uuid" ON "posts" ("uuid");
CREATE UNIQUE INDEX "posts_public_id_unique" ON "posts" ("public_id");
CREATE INDEX "idx_posts_feed" ON "posts" ("is_deleted", "created_at");
CREATE INDEX "idx_posts_user" ON "posts" ("user_id", "created_at");
CREATE INDEX "idx_posts_shared_post" ON "posts" ("shared_post_id");
CREATE INDEX "idx_posts_circle" ON "posts" ("circle_id");
CREATE INDEX "idx_posts_circle_feed" ON "posts" ("circle_id", "is_deleted", "is_pinned", "created_at", "id");
CREATE INDEX "idx_posts_feed_keyset" ON "posts" ("is_deleted", "created_at", "id");
CREATE INDEX "idx_posts_user_keyset" ON "posts" ("user_id", "is_deleted", "created_at", "id");
CREATE INDEX "ft_posts_body" ON "posts" USING GIN (to_tsvector('simple', coalesce("body", '')));
CREATE INDEX "idx_pal_post" ON "post_audience_lists" ("post_id");
CREATE INDEX "idx_pal_list" ON "post_audience_lists" ("list_id");
CREATE UNIQUE INDEX "uq_pau" ON "post_audience_users" ("post_id", "user_id");
CREATE INDEX "idx_pau_user" ON "post_audience_users" ("user_id");
CREATE INDEX "idx_post_media_post" ON "post_media" ("post_id", "position");
CREATE INDEX "idx_post_media_type_id" ON "post_media" ("media_type", "id");
CREATE INDEX "idx_polls_post" ON "post_polls" ("post_id");
CREATE INDEX "idx_poll_options_poll" ON "post_poll_options" ("poll_id");
CREATE UNIQUE INDEX "uniq_vote_per_option" ON "post_poll_votes" ("poll_id", "option_id", "user_id");
CREATE INDEX "idx_poll_votes_user" ON "post_poll_votes" ("user_id");
CREATE INDEX "idx_shares_original" ON "post_shares" ("original_post_id");
CREATE INDEX "idx_shares_user" ON "post_shares" ("user_id");
CREATE INDEX "idx_rate_limits_lookup" ON "rate_limits" ("action", "identifier", "created_at");
CREATE UNIQUE INDEX "uq_reaction_user_post" ON "reactions" ("user_id", "post_id");
CREATE UNIQUE INDEX "uq_reaction_user_comment" ON "reactions" ("user_id", "comment_id");
CREATE INDEX "fk_reactions_post_idx" ON "reactions" ("post_id");
CREATE INDEX "fk_reactions_comment_idx" ON "reactions" ("comment_id");
CREATE INDEX "idx_reactions_story" ON "reactions" ("story_id");
CREATE INDEX "idx_reports_status" ON "reports" ("status", "created_at");
CREATE INDEX "idx_reports_target" ON "reports" ("target_type", "target_id");
CREATE INDEX "idx_reports_reporter" ON "reports" ("reporter_id");
CREATE UNIQUE INDEX "uniq_saved_item" ON "saved_items" ("user_id", "item_type", "item_id");
CREATE UNIQUE INDEX "uniq_stories_public_id" ON "stories" ("public_id");
CREATE INDEX "idx_stories_active" ON "stories" ("expires_at");
CREATE INDEX "idx_stories_user" ON "stories" ("user_id", "created_at");
CREATE INDEX "idx_story_audience_lists_story" ON "story_audience_lists" ("story_id");
CREATE INDEX "idx_story_audience_users_story" ON "story_audience_users" ("story_id");
CREATE INDEX "idx_highlights_user" ON "story_highlights" ("user_id", "position");
CREATE INDEX "idx_highlight_items_highlight" ON "story_highlight_items" ("highlight_id", "position");
CREATE INDEX "fk_storyviews_user_idx" ON "story_views" ("user_id");
CREATE UNIQUE INDEX "trusted_chat_devices_unique_device" ON "trusted_chat_devices" ("user_id", "device_id");
CREATE INDEX "trusted_chat_devices_idx_user_id" ON "trusted_chat_devices" ("user_id");
CREATE INDEX "fk_typing_user_idx" ON "typing_status" ("user_id");
CREATE UNIQUE INDEX "uq_users_username" ON "users" ("username");
CREATE UNIQUE INDEX "uq_users_email" ON "users" ("email");
CREATE INDEX "idx_users_status" ON "users" ("status");
CREATE INDEX "idx_users_last_active_at" ON "users" ("last_active_at");
CREATE UNIQUE INDEX "uniq_user_badge" ON "user_circle_badges" ("user_id", "badge_id");
CREATE INDEX "idx_user_circle_badges_circle" ON "user_circle_badges" ("circle_id");
CREATE INDEX "idx_family_user" ON "user_family_members" ("user_id");
CREATE INDEX "idx_family_related" ON "user_family_members" ("related_user_id");
CREATE INDEX "idx_upd_partner" ON "user_profile_details" ("relationship_partner_id");
CREATE INDEX "idx_user_sessions_user" ON "user_sessions" ("user_id");
CREATE INDEX "idx_user_sessions_dsh" ON "user_sessions" ("device_secret_hash");
CREATE INDEX "idx_social_links_user" ON "user_social_links" ("user_id", "position");
CREATE INDEX "idx_vr_user" ON "verification_requests" ("user_id");
CREATE INDEX "idx_vr_status" ON "verification_requests" ("status");
CREATE INDEX "idx_videos_user_type" ON "videos" ("user_id", "video_type", "created_at");
CREATE INDEX "idx_videos_reels_feed" ON "videos" ("video_type", "created_at");

-- Foreign keys
ALTER TABLE "active_status_exceptions" ADD CONSTRAINT "fk_ase_target" FOREIGN KEY ("target_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "active_status_exceptions" ADD CONSTRAINT "fk_ase_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "blocks" ADD CONSTRAINT "fk_blocks_blocked" FOREIGN KEY ("blocked_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "blocks" ADD CONSTRAINT "fk_blocks_blocker" FOREIGN KEY ("blocker_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "circle_invites" ADD CONSTRAINT "fk_circle_invites_circle" FOREIGN KEY ("circle_id") REFERENCES "circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "circle_rules" ADD CONSTRAINT "fk_circle_rules_circle" FOREIGN KEY ("circle_id") REFERENCES "circles" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "comments" ADD CONSTRAINT "fk_comments_parent" FOREIGN KEY ("parent_id") REFERENCES "comments" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "comments" ADD CONSTRAINT "fk_comments_post" FOREIGN KEY ("post_id") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "comments" ADD CONSTRAINT "fk_comments_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "conversations" ADD CONSTRAINT "fk_conversations_created_by" FOREIGN KEY ("created_by") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "conversation_participants" ADD CONSTRAINT "fk_participants_conversation" FOREIGN KEY ("conversation_id") REFERENCES "conversations" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "conversation_participants" ADD CONSTRAINT "fk_participants_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "follows" ADD CONSTRAINT "fk_follows_followee" FOREIGN KEY ("followee_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "follows" ADD CONSTRAINT "fk_follows_follower" FOREIGN KEY ("follower_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "messages" ADD CONSTRAINT "fk_messages_conversation" FOREIGN KEY ("conversation_id") REFERENCES "conversations" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "messages" ADD CONSTRAINT "fk_messages_pinned_by" FOREIGN KEY ("pinned_by") REFERENCES "users" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "messages" ADD CONSTRAINT "fk_messages_reply_to" FOREIGN KEY ("reply_to_id") REFERENCES "messages" ("id") ON DELETE SET NULL ON UPDATE NO ACTION;
ALTER TABLE "messages" ADD CONSTRAINT "fk_messages_sender" FOREIGN KEY ("sender_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_deletes" ADD CONSTRAINT "fk_msgdel_message" FOREIGN KEY ("message_id") REFERENCES "messages" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_deletes" ADD CONSTRAINT "fk_msgdel_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_deliveries" ADD CONSTRAINT "fk_msgdeliv_message" FOREIGN KEY ("message_id") REFERENCES "messages" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_deliveries" ADD CONSTRAINT "fk_msgdeliv_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_media" ADD CONSTRAINT "fk_message_media_message" FOREIGN KEY ("message_id") REFERENCES "messages" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_reactions" ADD CONSTRAINT "fk_msgreact_message" FOREIGN KEY ("message_id") REFERENCES "messages" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "message_reactions" ADD CONSTRAINT "fk_msgreact_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notes" ADD CONSTRAINT "fk_notes_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notifications" ADD CONSTRAINT "fk_notif_actor" FOREIGN KEY ("actor_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notifications" ADD CONSTRAINT "fk_notif_comment" FOREIGN KEY ("comment_id") REFERENCES "comments" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notifications" ADD CONSTRAINT "fk_notif_message" FOREIGN KEY ("message_id") REFERENCES "messages" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notifications" ADD CONSTRAINT "fk_notif_post" FOREIGN KEY ("post_id") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notifications" ADD CONSTRAINT "fk_notif_recipient" FOREIGN KEY ("recipient_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "notifications" ADD CONSTRAINT "fk_notif_story" FOREIGN KEY ("story_id") REFERENCES "stories" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "password_resets" ADD CONSTRAINT "fk_password_resets_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "posts" ADD CONSTRAINT "fk_posts_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "reactions" ADD CONSTRAINT "fk_reactions_comment" FOREIGN KEY ("comment_id") REFERENCES "comments" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "reactions" ADD CONSTRAINT "fk_reactions_post" FOREIGN KEY ("post_id") REFERENCES "posts" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "reactions" ADD CONSTRAINT "fk_reactions_story" FOREIGN KEY ("story_id") REFERENCES "stories" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "reactions" ADD CONSTRAINT "fk_reactions_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "stories" ADD CONSTRAINT "fk_stories_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "story_audience_lists" ADD CONSTRAINT "fk_story_audience_lists_story" FOREIGN KEY ("story_id") REFERENCES "stories" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "story_audience_users" ADD CONSTRAINT "fk_story_audience_users_story" FOREIGN KEY ("story_id") REFERENCES "stories" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "story_views" ADD CONSTRAINT "fk_storyviews_story" FOREIGN KEY ("story_id") REFERENCES "stories" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "story_views" ADD CONSTRAINT "fk_storyviews_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "trusted_chat_devices" ADD CONSTRAINT "fk_trusted_device_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "typing_status" ADD CONSTRAINT "fk_typing_conversation" FOREIGN KEY ("conversation_id") REFERENCES "conversations" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "typing_status" ADD CONSTRAINT "fk_typing_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "user_chat_pins" ADD CONSTRAINT "fk_chat_pin_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "user_sessions" ADD CONSTRAINT "fk_user_sessions_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;
ALTER TABLE "verification_requests" ADD CONSTRAINT "fk_vr_user" FOREIGN KEY ("user_id") REFERENCES "users" ("id") ON DELETE CASCADE ON UPDATE NO ACTION;

-- Replaces MySQL "ON UPDATE CURRENT_TIMESTAMP"
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS trigger AS $$
BEGIN
  IF NEW IS DISTINCT FROM OLD AND NEW."updated_at" IS NOT DISTINCT FROM OLD."updated_at" THEN
    NEW."updated_at" := LOCALTIMESTAMP(0);
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "trg_albums_updated_at" BEFORE UPDATE ON "albums" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_circles_updated_at" BEFORE UPDATE ON "circles" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_conversations_updated_at" BEFORE UPDATE ON "conversations" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_events_updated_at" BEFORE UPDATE ON "events" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_friend_requests_updated_at" BEFORE UPDATE ON "friend_requests" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_notes_updated_at" BEFORE UPDATE ON "notes" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_posts_updated_at" BEFORE UPDATE ON "posts" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_reports_updated_at" BEFORE UPDATE ON "reports" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_users_updated_at" BEFORE UPDATE ON "users" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_user_chat_pins_updated_at" BEFORE UPDATE ON "user_chat_pins" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_user_profile_details_updated_at" BEFORE UPDATE ON "user_profile_details" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_verification_requests_updated_at" BEFORE UPDATE ON "verification_requests" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
CREATE TRIGGER "trg_videos_updated_at" BEFORE UPDATE ON "videos" FOR EACH ROW EXECUTE FUNCTION set_updated_at();
