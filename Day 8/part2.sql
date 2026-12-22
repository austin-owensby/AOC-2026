create or replace function get_character(password_start bigint, seed text) returns text as $$
	declare
		start_offset bigint;
		section_length bigint;
		section_start_mapped bigint;
		section_offset bigint;
	begin
		while password_start > length(seed) loop
			-- Determine the length of the section our password starts in
			start_offset = password_start - length(seed);
			
			-- The number of characters we insert increases by 1 after each insert
			-- The sum of integers from 1 to x is y = x * (x + 1) / 2
			-- The can be formatted as x^2 + x - 2y
			-- Use quadratic formula and looking only for the positive solution,
			--   we can have the formula -1 + sqrt(1 - 4 * (-2y)) / 2
			--   round down to get the section length as an integer
			section_length = ceil((sqrt(1 + 8 * start_offset) - 1) / 2);
			
			-- The section can be mapped to earlier values, since our section size increases by 1 and we start 1 later
			--  this grows by a factor of 2
			section_start_mapped = section_length * 2 - 1;
			
			-- The password within this section if offset from the start of the section
			-- The sections start is the section lengths summed up
			section_offset = start_offset - (section_length * (section_length - 1) / 2 + 1);
			
			-- Our password starts at an offset past this, but since we're in reverse the index that our password reference is lower
			password_start = section_start_mapped - section_offset;
		end loop;
		
		return substring(seed, cast(password_start as int), 1);
	end
$$ language plpgsql;

do $$
declare
	input_text text;
	seed text;
	password_start bigint;
	password_length int;
	answer text = '';
begin
	-- Read the input into variables
	input_text = pg_read_file('input.txt');
	seed = substring(input_text, 'Seed: (\w+)');
	password_start = substring(input_text, 'Password start: (\d+)')::int + 100000000000000;
	password_length = substring(input_text, 'Password length: (\d+)')::int;
	
	for i in 1..password_length loop
		answer = concat(answer, get_character(password_start + i - 1, seed));
	end loop;
	
	raise notice '%', answer;
end $$
