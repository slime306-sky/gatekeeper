# Graph Report - gatekeeper  (2026-12-17)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 69 nodes · 155 edges · 7 communities (5 shown, 2 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6

## God Nodes (most connected - your core abstractions)
1. `get_db()` - 14 edges
2. `read_session()` - 13 edges
3. `require_admin()` - 11 edges
4. `admin_reset_password()` - 7 edges
5. `admin_set_permissions()` - 7 edges
6. `auth_login()` - 7 edges
7. `auth_signup()` - 7 edges
8. `gatekeeper` - 7 edges
9. `admin_list_users()` - 6 edges
10. `admin_set_role()` - 6 edges

## Surprising Connections (you probably didn't know these)
- `admin_set_permissions()` --references--> `PermissionsPayload`  [EXTRACTED]
  app.py → app.py  _Bridges community 2 → community 4_
- `AuthPayload` --inherits--> `BaseModel`  [EXTRACTED]
  app.py →   _Bridges community 6 → community 2_
- `admin_delete_user()` --calls--> `get_db()`  [EXTRACTED]
  app.py → app.py  _Bridges community 2 → community 1_
- `read_session()` --calls--> `base64`  [EXTRACTED]
  app.py →   _Bridges community 1 → community 4_
- `read_session()` --calls--> `hmac`  [EXTRACTED]
  app.py →   _Bridges community 1 → community 5_

## Import Cycles
- None detected.

## Communities (7 total, 2 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.12
Nodes (16): external, name, DATA_DIR, PORT, build, container_name, environment, networks (+8 more)

### Community 1 - "Community 1"
Cohesion: 0.25
Nodes (12): admin_delete_user(), admin_list_users(), admin_page(), auth_logout(), auth_me(), auth_verify(), login_page(), parse_perms() (+4 more)

### Community 2 - "Community 2"
Cohesion: 0.23
Nodes (8): admin_approve_user(), admin_disable_user(), admin_reset_password(), admin_set_role(), get_db(), PasswordResetPayload, PermissionsPayload, RolePayload

### Community 4 - "Community 4"
Cohesion: 0.40
Nodes (3): admin_set_permissions(), init_db(), sign_session()

### Community 6 - "Community 6"
Cohesion: 0.67
Nodes (3): auth_login(), auth_signup(), AuthPayload

## Knowledge Gaps
- **2 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `get_db()` connect `Community 2` to `Community 1`, `Community 3`, `Community 4`, `Community 6`?**
  _High betweenness centrality (0.036) - this node is a cross-community bridge._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.11764705882352941 - nodes in this community are weakly interconnected._