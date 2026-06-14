import re
import os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'

# Files that need to be restored and re-processed
# ExpressScreen.js is already done correctly
files_to_process = [
    r'screens\HomeScreen.js',
    r'components\SearchBar.js',
    r'screens\detail\SecondHandDetailScreen.js',
    r'screens\PostScreen.js',
    r'screens\CarpoolScreen.js',
    r'screens\LostFoundScreen.js',
    r'navigation\TabNavigator.js',
    r'screens\detail\JobDetailScreen.js',
    r'screens\detail\CarpoolDetailScreen.js',
    r'screens\detail\LostFoundDetailScreen.js',
    r'screens\detail\ExpressDetailScreen.js',
    r'screens\JobScreen.js',
    r'screens\ServicesScreen.js',
    r'screens\detail\NewsDetailScreen.js',
    r'components\SectionHeader.js',
    r'components\Card.js',
]

# Style names that need cursor: 'pointer' per file
cursor_styles = {
    r'screens\HomeScreen.js': ['notificationBtn', 'quickAccessItem', 'bannerCard'],
    r'components\SearchBar.js': ['searchBtn'],
    r'screens\detail\SecondHandDetailScreen.js': ['contactButton', 'debugButton', 'favoriteButton', 'wantButton'],
    r'screens\PostScreen.js': ['typeCard', 'chip', 'imageSlot', 'closeButton', 'submitButton'],
    r'screens\CarpoolScreen.js': ['tabButton', 'joinButton', 'groupBuyButton', 'publishButton', 'fab'],
    r'screens\LostFoundScreen.js': ['toggleTab', 'categoryPill', 'resolveButton', 'headerButton', 'fab'],
    r'navigation\TabNavigator.js': ['postButtonContainer'],
    r'screens\detail\JobDetailScreen.js': ['applyButton', 'favoriteButton'],
    r'screens\detail\CarpoolDetailScreen.js': ['actionButton'],
    r'screens\detail\LostFoundDetailScreen.js': ['copyButton', 'resolveButton', 'clueButton', 'shareButton'],
    r'screens\detail\ExpressDetailScreen.js': ['copyButton', 'contactButton', 'acceptButton', 'acceptedButton'],
    r'screens\JobScreen.js': ['filterPill', 'applyButton'],
    r'screens\ServicesScreen.js': ['serviceCard', 'activityItem'],
    r'screens\detail\NewsDetailScreen.js': ['bottomButton'],
    r'components\SectionHeader.js': ['action'],
    r'components\Card.js': ['card'],
}

def find_matching_brace(text, start):
    """Find matching closing brace, respecting strings."""
    depth = 0
    i = start
    in_string = None
    while i < len(text):
        ch = text[i]
        if in_string:
            if ch == '\\' and i + 1 < len(text):
                i += 2
                continue
            if ch == in_string:
                in_string = None
        else:
            if ch in ('"', "'"):
                in_string = ch
            elif ch == '{':
                depth += 1
            elif ch == '}':
                depth -= 1
                if depth == 0:
                    return i
        i += 1
    return -1

def process_file(filepath, style_names_for_cursor):
    with open(filepath, 'r', encoding='utf-8-sig') as f:
        content = f.read()

    # Step 1: Replace import TouchableOpacity with Pressable
    content = re.sub(r',\s*TouchableOpacity,\s*Pressable,', ',\n  Pressable,', content)
    content = re.sub(r'TouchableOpacity,\s*Pressable', 'Pressable', content)
    # Handle single import case like: { View, Text, StyleSheet, TouchableOpacity }
    content = re.sub(r'\bTouchableOpacity\b', 'Pressable', content)

    # Step 2: Replace all <TouchableOpacity with <Pressable and </TouchableOpacity> with </Pressable
    content = content.replace('<TouchableOpacity', '<Pressable')
    content = content.replace('</TouchableOpacity>', '</Pressable>')

    # Step 3: Remove all activeOpacity={...} props
    content = re.sub(r'\n?\s*activeOpacity=\{[^}]*\}', '', content)

    # Step 4: Convert style props on Pressable elements to callback style
    # We need to find <Pressable tags and convert their style={...} to style={({ pressed }) => [..., pressed && { opacity: 0.7 }]}
    # Only process Pressable tags that have a style prop that is NOT already a callback

    result = []
    i = 0
    pressable_tag = '<Pressable'
    tag_len = len(pressable_tag)

    while i < len(content):
        if content[i:i+tag_len] == pressable_tag:
            tag_start = i
            # Find the closing > of this tag
            # Need to handle nested > in JSX expressions
            depth = 0
            j = i
            in_expr = False
            tag_end = -1
            while j < len(content):
                if content[j] == '{':
                    in_expr = True
                elif content[j] == '}':
                    in_expr = False
                elif content[j] == '>' and not in_expr:
                    tag_end = j
                    break
                j += 1

            if tag_end == -1:
                result.append(content[i:])
                break

            tag_str = content[i:tag_end+1]

            # Check if already has callback style
            if '({ pressed })' in tag_str:
                result.append(tag_str)
                i = tag_end + 1
                continue

            # Find style={ in this tag
            style_match = re.search(r'style=\{', tag_str)
            if style_match:
                # Find the { after style={
                brace_start_in_tag = style_match.end() - 1  # position of {
                # The absolute position in content
                abs_brace_start = tag_start + brace_start_in_tag

                # Find matching brace
                brace_end = find_matching_brace(content, abs_brace_start)
                if brace_end == -1:
                    result.append(tag_str)
                    i = tag_end + 1
                    continue

                style_value = content[abs_brace_start+1:brace_end]

                # Skip if already a function
                if '=>' in style_value or style_value.strip().startswith('('):
                    result.append(tag_str)
                    i = tag_end + 1
                    continue

                # Convert
                if style_value.strip().startswith('['):
                    inner = style_value.strip()[1:-1]
                    new_style = '({ pressed }) => [' + inner + ', pressed && { opacity: 0.7 }]'
                else:
                    new_style = '({ pressed }) => [' + style_value + ', pressed && { opacity: 0.7 }]'

                # Reconstruct
                before = content[tag_start:abs_brace_start]
                after = content[brace_end+1:tag_end+1]
                new_tag = before + new_style + after
                result.append(new_tag)
                i = tag_end + 1
            else:
                result.append(tag_str)
                i = tag_end + 1
        else:
            result.append(content[i])
            i += 1

    content = ''.join(result)

    # Step 5: Add cursor: 'pointer' to relevant style definitions
    for style_name in style_names_for_cursor:
        pattern = r'(\s+' + re.escape(style_name) + r':\s*\{)'
        match = re.search(pattern, content)
        if match:
            insert_pos = match.end()
            # Check if cursor already exists
            brace_depth = 1
            pos = insert_pos
            while pos < len(content) and brace_depth > 0:
                if content[pos] == '{':
                    brace_depth += 1
                elif content[pos] == '}':
                    brace_depth -= 1
                pos += 1
            style_block = content[insert_pos:pos-1]
            if 'cursor' not in style_block:
                if style_block.startswith('\n'):
                    new_block = '\n    cursor: \'pointer\',' + style_block[1:]
                else:
                    new_block = 'cursor: \'pointer\', ' + style_block
                content = content[:insert_pos] + new_block + content[pos-1:]

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f'Processed: {os.path.relpath(filepath, base)}')

for rel in files_to_process:
    fpath = os.path.join(base, rel)
    styles = cursor_styles.get(rel, [])
    process_file(fpath, styles)

print('\nDone!')
