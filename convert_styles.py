import re
import os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'
files = [
    r'screens\ExpressScreen.js',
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

def find_matching_brace(text, start):
    depth = 0
    for i in range(start, len(text)):
        if text[i] == '{':
            depth += 1
        elif text[i] == '}':
            depth -= 1
            if depth == 0:
                return i
    return -1

def convert_style_in_pressable(content):
    result = []
    i = 0
    pressable_tag = '<Pressable'
    tag_len = len(pressable_tag)
    while i < len(content):
        if content[i:i+tag_len] == pressable_tag:
            tag_start = i
            tag_end = content.find('>', i)
            if tag_end == -1:
                result.append(content[i:])
                break

            tag_content = content[i:tag_end+1]

            if '({ pressed })' in tag_content or '(pressed)' in tag_content:
                result.append(tag_content)
                i = tag_end + 1
                continue

            style_match = re.search(r'style=\{', tag_content)
            if style_match:
                style_start_in_tag = style_match.start()
                brace_start = style_start_in_tag + len('style={')
                brace_end = find_matching_brace(content, brace_start)
                if brace_end == -1:
                    result.append(tag_content)
                    i = tag_end + 1
                    continue

                style_value = content[brace_start:brace_end]

                if style_value.strip().startswith('(') or '=>' in style_value:
                    result.append(tag_content)
                    i = tag_end + 1
                    continue

                if style_value.strip().startswith('['):
                    inner = style_value.strip()[1:-1]
                    new_style_value = '({ pressed }) => [' + inner + ', pressed && { opacity: 0.7 }]'
                else:
                    new_style_value = '({ pressed }) => [' + style_value + ', pressed && { opacity: 0.7 }]'

                before_style = content[tag_start:brace_start]
                after_style = content[brace_end+1:tag_end+1]
                new_tag = before_style + new_style_value + after_style
                result.append(new_tag)
                i = tag_end + 1
            else:
                result.append(tag_content)
                i = tag_end + 1
        else:
            result.append(content[i])
            i += 1

    return ''.join(result)

for rel in files:
    fpath = os.path.join(base, rel)
    with open(fpath, 'r', encoding='utf-8-sig') as f:
        content = f.read()

    original = content
    content = convert_style_in_pressable(content)

    if content != original:
        with open(fpath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Updated: {rel}')
    else:
        print(f'No changes: {rel}')
