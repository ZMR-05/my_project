import re
import os

base = r'C:\Users\zmr\AppData\Roaming\TRAE SOLO CN\ModularData\ai-agent\work-mode-projects\6a2155c0241bf4738df2f09c\campus-app\src'

# Map of file -> list of style names used by Pressable elements that need cursor: 'pointer'
style_mappings = {
    r'screens\ExpressScreen.js': ['filterTab', 'headerButton', 'fab'],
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

for rel, style_names in style_mappings.items():
    fpath = os.path.join(base, rel)
    with open(fpath, 'r', encoding='utf-8-sig') as f:
        content = f.read()

    original = content

    for style_name in style_names:
        # Find the style definition: style_name: { ... }
        # We need to add cursor: 'pointer' inside the style object
        # Pattern: style_name: {\n  ...properties...\n  },
        # We want to add cursor: 'pointer' as the first property

        # Find the style definition start
        pattern = r'(\s*' + re.escape(style_name) + r':\s*\{)'
        match = re.search(pattern, content)
        if match:
            insert_pos = match.end()
            # Check if there's already a cursor property
            # Look ahead to find the closing brace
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
                # Add cursor: 'pointer' at the beginning of the style block
                # If the block starts with a newline, add after it
                if style_block.startswith('\n'):
                    new_block = '\n    cursor: \'pointer\',' + style_block[1:]
                else:
                    new_block = 'cursor: \'pointer\', ' + style_block
                content = content[:insert_pos] + new_block + content[pos-1:]

    if content != original:
        with open(fpath, 'w', encoding='utf-8') as f:
            f.write(content)
        print(f'Updated: {rel}')
    else:
        print(f'No changes: {rel}')
