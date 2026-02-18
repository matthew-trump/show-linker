from PIL import Image, ImageDraw

def create_showlinker_icon():
    # 1. Setup Canvas
    size = 512
    # Brand Colors - Dark Mode Aesthetic
    bg_color = (30, 30, 35)      # Deep Charcoal
    link_color_1 = (0, 255, 200) # Bright Cyan (Link 1)
    link_color_2 = (255, 0, 128) # Hot Pink (Link 2 - variety)
    text_color = (200, 200, 200) # Light Grey (Standard text)
    
    img = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 2. Draw the Container (The "Show Notes" Card)
    margin = size * 0.15
    draw.rounded_rectangle(
        [(margin, margin), (size - margin, size - margin)],
        radius=60, fill=bg_color
    )

    # 3. Draw the "Links" (Horizontal lines with a "link" styling)
    # We draw thick lines to be visible at 16x16px
    
    line_height = 45
    line_gap = 35
    start_x = size * 0.25
    end_x = size * 0.75
    current_y = size * 0.3

    # Link 1 (The Highlight)
    draw.rectangle(
        [(start_x, current_y), (end_x, current_y + line_height)],
        fill=link_color_1
    )
    
    # Decoration: A small "bullet point" to the left of the link
    draw.ellipse(
        [(start_x - 40, current_y), (start_x - 10, current_y + 30)],
        fill=link_color_1
    )

    # Link 2 (Secondary Link)
    current_y += line_height + line_gap
    draw.rectangle(
        [(start_x, current_y), (end_x * 0.8, current_y + line_height)],
        fill=link_color_2
    )
    
    draw.ellipse(
        [(start_x - 40, current_y), (start_x - 10, current_y + 30)],
        fill=link_color_2
    )

    # Text Line (Standard text, non-link)
    current_y += line_height + line_gap
    draw.rectangle(
        [(start_x, current_y), (end_x * 0.6, current_y + line_height)],
        fill=text_color
    )

    # 4. Save
    img.save('showlinker_favicon.ico', format='ICO', sizes=[(16,16), (32,32), (48,48), (256,256)])
    img.save('showlinker_logo.png', format='PNG')
    print("Created 'showlinker_favicon.ico' and 'showlinker_logo.png'")

if __name__ == "__main__":
    create_showlinker_icon()