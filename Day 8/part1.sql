do $$
declare
	input text;
	seed text;
	password_start int;
	password_length int;
	insert_length int := 1;

begin
	-- Read the input into variables
	input := pg_read_file('input.txt');
	seed := substring(input, 'Seed: (\w+)');
	password_start := substring(input, 'Password start: (\d+)')::int;
	password_length := substring(input, 'Password length: (\d+)')::int;
	
	drop table if exists characters;

	-- Initialize our text with the seed
	create table characters as
	select character
	from string_to_table(seed, NULL) as character;

	-- Keep extending the seed until we get to the desired length
	while (select count(*) from characters) < (password_start + password_length) loop		
		insert into characters
		select character from (
			select ctid as id, character
			from characters
			order by ctid
			limit insert_length
			offset insert_length - 1
		) order by id desc;
			
		insert_length := insert_length + 1;
	end loop;

	-- Get the answer
	raise notice '%', (select string_agg(character, '')
	from (
		select *
		from characters
		order by ctid
		limit password_length
		offset password_start - 1
	));
	
end $$
