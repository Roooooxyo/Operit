package com.ai.assistance.operit.core.config

import com.ai.assistance.operit.data.model.SystemToolPromptCategory
import com.ai.assistance.operit.data.model.ToolPrompt
import com.ai.assistance.operit.data.model.ToolParameterSchema

object SystemToolPromptsInternal {

    val internalToolCategoriesEn: List<SystemToolPromptCategory> =
        listOf(
            SystemToolPromptCategory(
                categoryName = "Internal Tools",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "fs",
                            description = "File system operations: read, write, move, copy, zip/unzip, open, share, apply, exists, info, delete.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "read | read_binary | write | write_binary | exists | info | move | copy | zip | unzip | open | share | apply | delete",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
read → read_file_full; read_binary → read_file_binary; write → write_file; write_binary → write_file_binary;
exists → file_exists; info → file_info; move → move_file; copy → copy_file; zip → zip_files;
unzip → unzip_files; open → open_file; share → share_file; apply → apply_file; delete → delete_file.
`args` is passed verbatim as that tool's parameters, e.g. {"path":"/sdcard/a.txt","environment":"android"}.
"""
                        ),
                        ToolPrompt(
                            name = "memory",
                            description = "Long-term memory: create, update, delete, link, query links, update user profile.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "create | update | delete | link | links | profile",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
create → create_memory; update → update_memory; delete → delete_memory; link → link_memories;
links → query_memory_links; profile → update_user_profile. Put that tool's params in `args`.
"""
                        ),
                        ToolPrompt(
                            name = "chat",
                            description = "Chat and session management: list/find/switch/create/delete/rename chats, send message, read messages, character cards, agent status.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "list | find | switch | create | delete | rename | send | messages | messages_range | cards | status | start | stop",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
list → list_chats; find → find_chat; switch → switch_chat; create → create_new_chat; delete → delete_chat;
rename → update_chat_title; send → send_message_to_ai; messages → get_chat_messages;
messages_range → get_chat_messages_range; cards → list_character_cards; status → agent_status;
start → start_chat_service; stop → stop_chat_service.
"""
                        ),
                        ToolPrompt(
                            name = "workflow",
                            description = "Workflow automation: list/get/create/update/patch/enable/disable/delete/trigger workflows.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "list | get | create | update | patch | enable | disable | delete | trigger",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
list → get_all_workflows; get → get_workflow; create → create_workflow; update → update_workflow;
patch → patch_workflow; enable → enable_workflow; disable → disable_workflow;
delete → delete_workflow; trigger → trigger_workflow.
"""
                        ),
                        ToolPrompt(
                            name = "model_config",
                            description = "Model configuration: list/create/update/delete model configs, function-model bindings, connectivity test.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "list | create | update | delete | test | list_function | get_function | set_function",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
list → list_model_configs; create → create_model_config; update → update_model_config;
delete → delete_model_config; test → test_model_config_connection;
list_function → list_function_model_configs; get_function → get_function_model_config;
set_function → set_function_model_config.
"""
                        ),
                        ToolPrompt(
                            name = "android",
                            description = "Android system control: device info, intents, broadcasts, settings, app install/uninstall/start/stop, notifications, usage, location.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "info | intent | broadcast | setting_get | setting_set | install | uninstall | apps | start_app | stop_app | notifications | notify | toast | usage | location | close_virtual_display",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
info → device_info; intent → execute_intent; broadcast → send_broadcast;
setting_get → get_system_setting; setting_set → modify_system_setting;
install → install_app; uninstall → uninstall_app; apps → list_installed_apps;
start_app → start_app; stop_app → stop_app; notifications → get_notifications;
notify → send_notification; toast → toast; usage → get_app_usage_time;
location → get_device_location; close_virtual_display → close_all_virtual_displays.
"""
                        ),
                        ToolPrompt(
                            name = "speech",
                            description = "Speech services configuration and TTS test.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "get | set | test_tts",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
get → get_speech_services_config; set → set_speech_services_config; test_tts → test_tts_playback.
"""
                        ),
                        ToolPrompt(
                            name = "ui",
                            description = "On-screen UI automation: snapshot page, tap, long press, swipe, click element, input text, press key, screenshot, run UI subagent.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "snapshot | tap | long_press | swipe | click | input | key | screenshot | agent",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
snapshot → get_page_info; tap → tap; long_press → long_press; swipe → swipe;
click → click_element; input → set_input_text; key → press_key;
screenshot → capture_screenshot; agent → run_ui_subagent.
Take `snapshot` first and reuse the returned element bounds/ids before tapping.
"""
                        ),
                        ToolPrompt(
                            name = "shell",
                            description = "Run a shell command on the device (Android) or in the Linux container. Interactive terminal sessions are driven through the same tool.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "env",
                                        type = "string",
                                        description = "execution environment: android | linux (default android)",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "exec | create | input | screen | close (default exec)",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "command",
                                        type = "string",
                                        description = "shell command to run (for action=exec)",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "session_id",
                                        type = "string",
                                        description = "terminal session id (for action=input/screen/close)",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "session_name",
                                        type = "string",
                                        description = "session name when action=create",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "input",
                                        type = "string",
                                        description = "text to write into the session (action=input)",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "control",
                                        type = "string",
                                        description = "control key for action=input, e.g. enter / ctrl",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "string",
                                        description = "timeout in milliseconds",
                                        required = false
                                    )
                                ),
                            details = """
  - `env=android` runs through the device shell (su/Shizuku when available).
  - `env=linux` runs inside the persistent Linux container; omit `session_id` for one-shot commands.
  - `action=create|input|screen|close` manage interactive sessions; `session_id` is returned by `create`.
  - Output is captured and truncated when very large; prefer targeted commands over dumping whole files.
"""
                        ),
                        ToolPrompt(
                            name = "browser",
                            description = "Drive a headless browser session: navigate, click, type, snapshot, screenshot, evaluate JS.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "navigate | click | type | snapshot | screenshot | evaluate | fill_form | select_option | hover | drag | press_key | wait_for | tabs | close | console_messages | network_requests | resize | file_upload | handle_dialog | navigate_back | run_code",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "url",
                                        type = "string",
                                        description = "target url for action=navigate",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "ref",
                                        type = "string",
                                        description = "element ref from the latest snapshot",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "text",
                                        type = "string",
                                        description = "text to type or value to set",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "code",
                                        type = "string",
                                        description = "JavaScript source for action=evaluate/run_code",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "selector",
                                        type = "string",
                                        description = "CSS selector when no ref is available",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "fields",
                                        type = "string",
                                        description = "JSON array of {ref,value} for action=fill_form",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "key",
                                        type = "string",
                                        description = "key name for action=press_key",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "path",
                                        type = "string",
                                        description = "output path for screenshots or input path for uploads",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "string",
                                        description = "wait timeout in milliseconds",
                                        required = false
                                    )
                                ),
                            details = """
  - Always call `action=snapshot` before clicking or typing, then pass the returned `ref`.
  - `screenshot` writes a PNG to the given `path`.
  - Refs become invalid after navigation; take a new snapshot.
"""
                        ),
                        ToolPrompt(
                            name = "bluetooth",
                            description = "Talk to Bluetooth classic and BLE devices: scan, pair, connect, send/receive, subscribe notifications.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "state | enable | bonded | scan | connect | listen | accept | send | read | send_and_read | close | ble_connect | ble_discover | ble_read | ble_write | ble_write_and_read | ble_subscribe | ble_notifications",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "address",
                                        type = "string",
                                        description = "device MAC address",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "name",
                                        type = "string",
                                        description = "device name for scanning or connect-by-name",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "uuid",
                                        type = "string",
                                        description = "service/characteristic UUID",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "data",
                                        type = "string",
                                        description = "payload to send (base64 or utf8 text)",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "string",
                                        description = "operation timeout in milliseconds",
                                        required = false
                                    )
                                ),
                            details = """
  - Permissions are required for scanning; the tool returns a structured error when missing.
  - `ble_subscribe` keeps a subscription; read it back with `ble_notifications`.
"""
                        ),
                        ToolPrompt(
                            name = "music",
                            description = "Control local music playback: play, queue, pause, resume, stop, seek, volume, status.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "play | queue | pause | resume | stop | seek | volume | status",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "source",
                                        type = "string",
                                        description = "file path or url for action=play",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "source_type",
                                        type = "string",
                                        description = "auto | file | url",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "title",
                                        type = "string",
                                        description = "display title",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "artist",
                                        type = "string",
                                        description = "display artist",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "loop",
                                        type = "string",
                                        description = "true to loop",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "volume",
                                        type = "string",
                                        description = "volume 0-100",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "position_ms",
                                        type = "string",
                                        description = "playback position in milliseconds for seek",
                                        required = false
                                    )
                                ),
                            details = """
  - `play` starts a single track, `queue` appends to the current queue.
  - `status` returns current track, position and queue length.
"""
                        ),
                        ToolPrompt(
                            name = "calculate",
                            description = "Evaluate a math expression.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "expression",
                                        type = "string",
                                        description = "math expression, e.g. \"(1+2)*3\"",
                                        required = true
                                    )
                                )
                        ),
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Extended Memory Tools",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Extended HTTP Tools",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "http_request",
                            description = "Send HTTP request.",
                            parametersStructured = listOf(
                                ToolParameterSchema(name = "url", type = "string", description = "url", required = true),
                                ToolParameterSchema(name = "method", type = "string", description = "GET/POST/PUT/DELETE", required = true),
                                ToolParameterSchema(name = "headers", type = "string", description = "headers", required = false),
                                ToolParameterSchema(name = "body", type = "string", description = "body", required = false),
                                ToolParameterSchema(name = "body_type", type = "string", description = "json/form/text/xml", required = false),
                                ToolParameterSchema(name = "ignore_ssl", type = "boolean", description = "ignore https certificate verification, true/false", required = false)
                            )
                        ),
                        ToolPrompt(
                            name = "multipart_request",
                            description = "Upload files.",
                            parametersStructured = listOf(
                                ToolParameterSchema(name = "url", type = "string", description = "url", required = true),
                                ToolParameterSchema(name = "method", type = "string", description = "POST/PUT", required = true),
                                ToolParameterSchema(name = "headers", type = "string", description = "headers", required = false),
                                ToolParameterSchema(name = "form_data", type = "string", description = "form_data", required = false),
                                ToolParameterSchema(name = "files", type = "string", description = "JSON array string. Each item is an object: {\"field_name\": string, \"file_path\": string, \"content_type\"?: string, \"file_name\"?: string}", required = false),
                                ToolParameterSchema(name = "ignore_ssl", type = "boolean", description = "ignore https certificate verification, true/false", required = false)
                            )
                        ),
                        ToolPrompt(
                            name = "manage_cookies",
                            description = "Manage cookies.",
                            parametersStructured = listOf(
                                ToolParameterSchema(name = "action", type = "string", description = "get/set/clear", required = true),
                                ToolParameterSchema(name = "domain", type = "string", description = "domain", required = false),
                                ToolParameterSchema(name = "cookies", type = "string", description = "cookies", required = false)
                            )
                        )
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Extended File Tools",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Tasker Tools",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "trigger_tasker_event",
                            description = "Trigger a Tasker event.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "task_type",
                                        type = "string",
                                        description = "Tasker event type",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "arg1",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg2",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg3",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg4",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg5",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "args_json",
                                        type = "string",
                                        description = "optional, JSON object string",
                                        required = false
                                    )
                                )
                        )
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Workflow Tools",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Chat Tools",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Internal File Tools",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Internal UI Tools",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Software Settings Tools",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "read_environment_variable",
                            description = "Read current value of an environment variable by key.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "key",
                                        type = "string",
                                        description = "environment variable key",
                                        required = true
                                    )
                                )
                        ),
                        ToolPrompt(
                            name = "write_environment_variable",
                            description = "Write an environment variable by key; empty value clears it.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "key",
                                        type = "string",
                                        description = "environment variable key",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "value",
                                        type = "string",
                                        description = "optional, value to write; empty clears the key",
                                        required = false
                                    )
                                )
                        ),
                        ToolPrompt(
                            name = "list_sandbox_packages",
                            description = "List sandbox packages (built-in and external) with current enabled states and management paths.",
                            parametersStructured = listOf()
                        ),
                        ToolPrompt(
                            name = "set_sandbox_package_enabled",
                            description = "Enable or disable a sandbox package by package_name.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "package_name",
                                        type = "string",
                                        description = "sandbox package name",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "enabled",
                                        type = "boolean",
                                        description = "true to enable, false to disable",
                                        required = true
                                    )
                                )
                        ),
                        ToolPrompt(
                            name = "restart_mcp_with_logs",
                            description = "Restart MCP plugin startup flow and return per-plugin startup logs.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "integer",
                                        description = "optional, max wait time in milliseconds",
                                        required = false,
                                        default = "120000"
                                    )
                                )
                        ),
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Internal System Tools",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "ffmpeg_info",
                            description = "Get FFmpeg information.",
                            parametersStructured = listOf()
                        ),
                        ToolPrompt(
                            name = "ffmpeg_convert",
                            description = "Convert a video file using FFmpeg.",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "input_path",
                                        type = "string",
                                        description = "input file path",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "output_path",
                                        type = "string",
                                        description = "output file path",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "format",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "resolution",
                                        type = "string",
                                        description = "optional, e.g. 1280x720",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "bitrate",
                                        type = "string",
                                        description = "optional, e.g. 1000k",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "audio_codec",
                                        type = "string",
                                        description = "optional",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "video_codec",
                                        type = "string",
                                        description = "optional, use h264 for H.264 encoding",
                                        required = false
                                    )
                                )
                        )
                    )
            )
        )

    val internalToolCategoriesCn: List<SystemToolPromptCategory> =
        listOf(
            SystemToolPromptCategory(
                categoryName = "内部工具",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "fs",
                            description = "文件操作：读、写、移动、复制、压缩解压、打开、分享、增量编辑、存在性、信息、删除。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "read | read_binary | write | write_binary | exists | info | move | copy | zip | unzip | open | share | apply | delete",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
`args` 会原样作为对应旧工具的参数传下去，例如 {"path":"/sdcard/a.txt","environment":"android"}。
read→read_file_full，write→write_file，move→move_file，zip→zip_files，apply→apply_file，delete→delete_file。
"""
                        ),
                        ToolPrompt(
                            name = "memory",
                            description = "长期记忆：创建、更新、删除、关联、查询关联、更新用户画像。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "create | update | delete | link | links | profile",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
`args` 原样透传：create→create_memory，link→link_memories，links→query_memory_links，profile→update_user_profile。
"""
                        ),
                        ToolPrompt(
                            name = "chat",
                            description = "会话管理：列出/查找/切换/新建/删除/重命名会话，发消息、读消息、角色卡、Agent 状态。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "list | find | switch | create | delete | rename | send | messages | messages_range | cards | status | start | stop",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
`args` 原样透传：list→list_chats，send→send_message_to_ai，messages→get_chat_messages，cards→list_character_cards。
"""
                        ),
                        ToolPrompt(
                            name = "workflow",
                            description = "工作流：列出/获取/创建/更新/补丁/启用/停用/删除/触发。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "list | get | create | update | patch | enable | disable | delete | trigger",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
`args` 原样透传。enable/disable 需要 workflow id。
"""
                        ),
                        ToolPrompt(
                            name = "model_config",
                            description = "模型配置：列出/创建/更新/删除模型，功能模型绑定，连通性测试。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "list | create | update | delete | test | list_function | get_function | set_function",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
`args` 原样透传。test 需要模型配置 id。
"""
                        ),
                        ToolPrompt(
                            name = "android",
                            description = "安卓系统控制：设备信息、Intent、广播、系统设置、应用安装卸载启停、通知、使用时长、定位。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "info | intent | broadcast | setting_get | setting_set | install | uninstall | apps | start_app | stop_app | notifications | notify | toast | usage | location | close_virtual_display",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
`args` 原样透传。install/uninstall 需要 path 或 package。
"""
                        ),
                        ToolPrompt(
                            name = "speech",
                            description = "语音服务配置与 TTS 测试。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "get | set | test_tts",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
get→get_speech_services_config，set→set_speech_services_config，test_tts→test_tts_playback。
"""
                        ),
                        ToolPrompt(
                            name = "ui",
                            description = "屏幕 UI 自动化：页面快照、点击、长按、滑动、按元素点击、输入、按键、截图、UI 子代理。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "snapshot | tap | long_press | swipe | click | input | key | screenshot | agent",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "args",
                                        type = "string",
                                        description = "JSON object of the underlying tool's parameters, passed through verbatim",
                                        required = false
                                    ),
                                ),
                            details = """
先 `snapshot` 拿元素信息再操作。`args` 原样透传。
"""
                        ),
                        ToolPrompt(
                            name = "shell",
                            description = "在设备（Android）或 Linux 容器中执行 shell 命令；交互式终端会话也由本工具驱动。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "env",
                                        type = "string",
                                        description = "执行环境：android | linux（默认 android）",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "exec | create | input | screen | close（默认 exec）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "command",
                                        type = "string",
                                        description = "要执行的命令（action=exec）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "session_id",
                                        type = "string",
                                        description = "终端会话 id（action=input/screen/close）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "session_name",
                                        type = "string",
                                        description = "会话名（action=create）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "input",
                                        type = "string",
                                        description = "写入会话的文本（action=input）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "control",
                                        type = "string",
                                        description = "控制键，例如 enter / ctrl",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "string",
                                        description = "超时毫秒数",
                                        required = false
                                    )
                                ),
                            details = """
  - `env=android` 走设备 shell（有 root/Shizuku 时自动提权）。
  - `env=linux` 走常驻 Linux 容器；不传 `session_id` 时为一次性命令。
  - `create|input|screen|close` 管理交互会话，`session_id` 由 `create` 返回。
  - 输出过大会被截断，尽量用精确命令代替整文件输出。
"""
                        ),
                        ToolPrompt(
                            name = "browser",
                            description = "驱动无头浏览器：导航、点击、输入、快照、截图、执行 JS。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "navigate | click | type | snapshot | screenshot | evaluate | fill_form | select_option | hover | drag | press_key | wait_for | tabs | close | console_messages | network_requests | resize | file_upload | handle_dialog | navigate_back | run_code",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "url",
                                        type = "string",
                                        description = "navigate 的目标地址",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "ref",
                                        type = "string",
                                        description = "最近一次快照里的元素 ref",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "text",
                                        type = "string",
                                        description = "要输入或设置的值",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "code",
                                        type = "string",
                                        description = "evaluate/run_code 的 JS 源码",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "selector",
                                        type = "string",
                                        description = "没有 ref 时的 CSS 选择器",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "fields",
                                        type = "string",
                                        description = "fill_form 用的 {ref,value} 数组 JSON",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "key",
                                        type = "string",
                                        description = "press_key 的按键名",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "path",
                                        type = "string",
                                        description = "截图输出路径或上传文件路径",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "string",
                                        description = "等待超时毫秒数",
                                        required = false
                                    )
                                ),
                            details = """
  - 点击/输入前必须先 `action=snapshot`，并使用返回的 `ref`。
  - `screenshot` 会把 PNG 写到 `path`。
  - 导航后 ref 失效，需要重新快照。
"""
                        ),
                        ToolPrompt(
                            name = "bluetooth",
                            description = "与蓝牙经典设备及 BLE 设备通信：扫描、配对、连接、收发、订阅通知。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "state | enable | bonded | scan | connect | listen | accept | send | read | send_and_read | close | ble_connect | ble_discover | ble_read | ble_write | ble_write_and_read | ble_subscribe | ble_notifications",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "address",
                                        type = "string",
                                        description = "设备 MAC 地址",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "name",
                                        type = "string",
                                        description = "设备名（扫描或按名连接）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "uuid",
                                        type = "string",
                                        description = "服务/特征 UUID",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "data",
                                        type = "string",
                                        description = "要发送的数据（base64 或 utf8 文本）",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "string",
                                        description = "操作超时毫秒数",
                                        required = false
                                    )
                                ),
                            details = """
  - 扫描需要权限，缺权限时返回结构化错误。
  - `ble_subscribe` 保持订阅，用 `ble_notifications` 取回数据。
"""
                        ),
                        ToolPrompt(
                            name = "music",
                            description = "控制本地音乐播放：播放、入队、暂停、继续、停止、跳转、音量、状态。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "action",
                                        type = "string",
                                        description = "play | queue | pause | resume | stop | seek | volume | status",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "source",
                                        type = "string",
                                        description = "play 的文件路径或 URL",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "source_type",
                                        type = "string",
                                        description = "auto | file | url",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "title",
                                        type = "string",
                                        description = "显示标题",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "artist",
                                        type = "string",
                                        description = "显示艺术家",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "loop",
                                        type = "string",
                                        description = "true 表示循环",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "volume",
                                        type = "string",
                                        description = "音量 0-100",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "position_ms",
                                        type = "string",
                                        description = "seek 的位置毫秒",
                                        required = false
                                    )
                                ),
                            details = """
  - `play` 播单曲，`queue` 追加到队列。
  - `status` 返回当前曲目、进度与队列长度。
"""
                        ),
                        ToolPrompt(
                            name = "calculate",
                            description = "计算数学表达式。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "expression",
                                        type = "string",
                                        description = "数学表达式，例如 \"(1+2)*3\"",
                                        required = true
                                    )
                                )
                        ),
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "拓展记忆工具",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "拓展 HTTP 工具",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "http_request",
                            description = "发送HTTP请求。",
                            parametersStructured = listOf(
                                ToolParameterSchema(name = "url", type = "string", description = "url", required = true),
                                ToolParameterSchema(name = "method", type = "string", description = "GET/POST/PUT/DELETE", required = true),
                                ToolParameterSchema(name = "headers", type = "string", description = "headers", required = false),
                                ToolParameterSchema(name = "body", type = "string", description = "body", required = false),
                                ToolParameterSchema(name = "body_type", type = "string", description = "json/form/text/xml", required = false),
                                ToolParameterSchema(name = "ignore_ssl", type = "boolean", description = "是否忽略HTTPS证书校验，true/false", required = false)
                            )
                        ),
                        ToolPrompt(
                            name = "multipart_request",
                            description = "上传文件。",
                            parametersStructured = listOf(
                                ToolParameterSchema(name = "url", type = "string", description = "url", required = true),
                                ToolParameterSchema(name = "method", type = "string", description = "POST/PUT", required = true),
                                ToolParameterSchema(name = "headers", type = "string", description = "headers", required = false),
                                ToolParameterSchema(name = "form_data", type = "string", description = "form_data", required = false),
                                ToolParameterSchema(name = "files", type = "string", description = "JSON数组字符串。每个元素是对象: {\"field_name\": 字符串, \"file_path\": 字符串, 可选 \"content_type\": 字符串, 可选 \"file_name\": 字符串}", required = false),
                                ToolParameterSchema(name = "ignore_ssl", type = "boolean", description = "是否忽略HTTPS证书校验，true/false", required = false)
                            )
                        ),
                        ToolPrompt(
                            name = "manage_cookies",
                            description = "管理cookies。",
                            parametersStructured = listOf(
                                ToolParameterSchema(name = "action", type = "string", description = "get/set/clear", required = true),
                                ToolParameterSchema(name = "domain", type = "string", description = "domain", required = false),
                                ToolParameterSchema(name = "cookies", type = "string", description = "cookies", required = false)
                            )
                        )
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "拓展文件工具",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "Tasker 工具",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "trigger_tasker_event",
                            description = "触发 Tasker 事件。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "task_type",
                                        type = "string",
                                        description = "Tasker 事件类型",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "arg1",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg2",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg3",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg4",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "arg5",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "args_json",
                                        type = "string",
                                        description = "可选，JSON 对象字符串",
                                        required = false
                                    )
                                )
                        )
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "工作流工具",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "对话工具",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "内部文件工具",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "内部 UI 工具",
                tools =
                    listOf(
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "软件设置工具",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "read_environment_variable",
                            description = "按 key 读取环境变量当前值。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "key",
                                        type = "string",
                                        description = "环境变量名",
                                        required = true
                                    )
                                )
                        ),
                        ToolPrompt(
                            name = "write_environment_variable",
                            description = "按 key 写入环境变量；value 为空时清除该变量。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "key",
                                        type = "string",
                                        description = "环境变量名",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "value",
                                        type = "string",
                                        description = "可选，写入值；空值清除该变量",
                                        required = false
                                    )
                                )
                        ),
                        ToolPrompt(
                            name = "list_sandbox_packages",
                            description = "列出沙盒包（内置与外部）及当前启用状态和管理路径。",
                            parametersStructured = listOf()
                        ),
                        ToolPrompt(
                            name = "set_sandbox_package_enabled",
                            description = "按 package_name 启用或停用沙盒包。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "package_name",
                                        type = "string",
                                        description = "沙盒包名称",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "enabled",
                                        type = "boolean",
                                        description = "true 启用，false 停用",
                                        required = true
                                    )
                                )
                        ),
                        ToolPrompt(
                            name = "restart_mcp_with_logs",
                            description = "重启 MCP 插件启动流程，并返回每个插件的启动日志。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "timeout_ms",
                                        type = "integer",
                                        description = "可选，最大等待时长（毫秒）",
                                        required = false,
                                        default = "120000"
                                    )
                                )
                        ),
                    )
            ),
            SystemToolPromptCategory(
                categoryName = "内部系统工具",
                tools =
                    listOf(
                        ToolPrompt(
                            name = "ffmpeg_info",
                            description = "获取 FFmpeg 信息。",
                            parametersStructured = listOf()
                        ),
                        ToolPrompt(
                            name = "ffmpeg_convert",
                            description = "使用 FFmpeg 转换视频文件。",
                            parametersStructured =
                                listOf(
                                    ToolParameterSchema(
                                        name = "input_path",
                                        type = "string",
                                        description = "输入文件路径",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "output_path",
                                        type = "string",
                                        description = "输出文件路径",
                                        required = true
                                    ),
                                    ToolParameterSchema(
                                        name = "format",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "resolution",
                                        type = "string",
                                        description = "可选，例如 1280x720",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "bitrate",
                                        type = "string",
                                        description = "可选，例如 1000k",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "audio_codec",
                                        type = "string",
                                        description = "可选",
                                        required = false
                                    ),
                                    ToolParameterSchema(
                                        name = "video_codec",
                                        type = "string",
                                        description = "可选，H.264 编码请使用 h264",
                                        required = false
                                    )
                                )
                        )
                    )
            )
        )
}
